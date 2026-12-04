# TrackHub production deployment

[English](DEPLOYMENT.md) | [Deutsch](DEPLOYMENT.de.md)

I deployed TrackHub on a Contabo Cloud VPS with 4 vCPU, 8 GB RAM and a 100 GB SSD. It runs Ubuntu 24.04 LTS, Docker Engine, Docker Compose and a Cloudflare Tunnel managed by systemd. I deploy production releases from `main`. This guide records how I set up the server, why I made some of those choices, and how to reproduce and maintain the deployment. [https://mytrackhub.eu](https://mytrackhub.eu)

## Architecture

```mermaid
flowchart LR
    Browser -->|"HTTPS"| Edge["Cloudflare DNS and HTTPS edge"]
    Edge -->|"Encrypted Cloudflare Tunnel"| Connector["cloudflared on the VPS"]
    Connector -->|"HTTP to 127.0.0.1:5173"| Frontend["Nginx · React SPA"]
    Frontend -->|"/api/* · backend:8080"| Backend["Spring Boot · Java 21"]
    Backend -->|"db:5432"| DB[("PostgreSQL 17")]
    Backend -->|"HTTPS · server-side API key"| Clash["Clash of Clans API"]
```

I publish only Nginx, on IPv4 loopback, so public requests reach it through the tunnel and pass through its rate limits. Spring Boot and PostgreSQL communicate on the Compose bridge and have no host port mappings. Cloudflare handles public HTTPS. The `cloudflared` service connects out from the VPS and forwards requests to the loopback listener.

Nginx serves the React build and handles client-side routes. For API requests, it strips the `/api` prefix and proxies to Spring Boot.

Spring Security uses stateless JWT authentication and BCrypt password hashing. Task queries enforce account ownership. Spring Boot keeps the Clash API key server-side, and I restricted the key to the VPS's outbound public IP in the provider's portal.

## Prepare the VPS

Use a non-root deployment account with sudo access and an SSH public key. Keep the provider console available while changing access settings. Install Git, curl, OpenSSL and UFW if needed. Add `mytrackhub.eu` to the Cloudflare account that will manage its DNS and tunnel.

```bash
sudo apt update
sudo apt install git curl openssl ufw unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
systemctl list-timers --all apt-daily-upgrade.timer
```

I enabled unattended Ubuntu security updates in production. On a fresh host, enable them when prompted and review the update sources and schedule under `/etc/apt/apt.conf.d/`. Set aside time for any required reboots and Docker package updates. [Ubuntu automatic updates](https://documentation.ubuntu.com/server/how-to/software/automatic-updates/)

### SSH and firewall

Add your public key to the deployment user's `~/.ssh/authorized_keys` and test key login in a second session. On a stock Ubuntu installation, put these settings in an early drop-in such as `/etc/ssh/sshd_config.d/00-trackhub.conf`. Check existing drop-ins and `Match` blocks for settings that affect the deployment account.

```text
PubkeyAuthentication yes
PermitRootLogin no
PasswordAuthentication no
KbdInteractiveAuthentication no
```

```bash
sudo sshd -t
sudo sshd -T | grep -E '^(pubkeyauthentication|permitrootlogin|passwordauthentication|kbdinteractiveauthentication) '
sudo systemctl reload ssh.service
```

Keep the original session open until you can connect again with your key. [Ubuntu OpenSSH server setup](https://documentation.ubuntu.com/server/how-to/security/openssh-server/)

Allow the `OpenSSH` profile before enabling UFW, or allow the configured SSH port if it differs from the default. Review the existing rules so SSH is the only inbound allowance. If IPv6 is enabled on the host, check that UFW covers it too. The tunnel connects out, so there is no need to open inbound HTTP or HTTPS ports. [Ubuntu firewall configuration](https://documentation.ubuntu.com/server/how-to/security/firewalls/)

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw default deny routed
sudo ufw allow OpenSSH
sudo ufw enable
sudo ufw status verbose
```

### Docker Engine and Compose

Use Docker's official Ubuntu apt repository to install `docker-ce`, `docker-ce-cli`, `containerd.io`, `docker-buildx-plugin` and `docker-compose-plugin`. Use a supported Engine release, version 28.0.0 or later. On older releases, other hosts on the same local network segment could reach ports published to loopback. Docker port publishing can also bypass UFW filtering, so check the bindings in Compose. The Java and Node builds run inside Docker. [Docker Engine installation on Ubuntu](https://docs.docker.com/engine/install/ubuntu/), [Docker port publishing](https://docs.docker.com/engine/network/port-publishing/)

```bash
sudo systemctl enable --now docker.service
sudo docker version
sudo docker compose version
```

## Check out and configure a release

On a fresh VPS, clone the repository as the deployment user. For an update, use the current checkout and keep its project name, database credentials and volume.

```bash
git clone --branch main --single-branch https://github.com/ic23b050/trackhub.git "$HOME/trackhub"
cd "$HOME/trackhub"
git rev-parse --short HEAD
```

Deploy a `main` release that contains [the production override](../deploy/compose.production.yaml). Run the remaining Compose commands from the repository root.

### Environment and secrets

Keep production values in the server's Git-ignored `.env` at the repository root. The deployment user should own the file with mode `600`. The repository lists the same variables in [`.env.example`](../.env.example).

| Variable | Production value or source |
| --- | --- |
| `COMPOSE_PROJECT_NAME` | `trackhub` |
| `POSTGRES_DB` | `trackhub` |
| `POSTGRES_USER` | `trackhub_user` |
| `POSTGRES_PASSWORD` | Independently generated PostgreSQL password |
| `JWT_SECRET` | Independently generated signing secret, at least 32 bytes as UTF-8 |
| `JWT_EXPIRATION` | `3600000` milliseconds (one hour) |
| `CLASH_API_KEY` | Key from the Clash of Clans developer portal, restricted to the VPS's outbound public IP |

On a fresh installation, run this Bash block with shell tracing off. It generates two independent 32-byte random values encoded as hex and refuses to overwrite an existing `.env`.

```bash
(
  set +x
  set -e -o noclobber
  umask 077
  db_password=$(openssl rand -hex 32)
  jwt_secret=$(openssl rand -hex 32)
  printf '%s\n' \
    'COMPOSE_PROJECT_NAME=trackhub' \
    'POSTGRES_DB=trackhub' \
    'POSTGRES_USER=trackhub_user' \
    "POSTGRES_PASSWORD=$db_password" \
    "JWT_SECRET=$jwt_secret" \
    'JWT_EXPIRATION=3600000' \
    'CLASH_API_KEY=' > .env
)
```

Set `CLASH_API_KEY` in a private editor. Keep secrets out of shell arguments, screenshots, logs and support tickets. Check ownership and permissions with `stat -c '%a %U %n' .env`, then confirm Git ignores the file with `git check-ignore .env`. Use `config --quiet` to check that Compose has the required values without printing them.

### Compose and Nginx

Define this helper in each deployment shell.

```bash
dc() {
  sudo docker compose --env-file .env -f compose.yaml -f deploy/compose.production.yaml "$@"
}
```

Compose resolves relative paths from the first file. Here, that means the override mounts `./deploy/nginx.production.conf` from the repository root at `/etc/nginx/conf.d/default.conf`, read-only. The override also sets `restart: unless-stopped` on all three services and allows `https://mytrackhub.eu` as the backend CORS origin. The bridge uses subnet `172.18.0.0/16` and gateway `172.18.0.1`. Check existing Docker networks and host routes for conflicts before the first deployment. [Compose override path rules](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/)

```bash
bash deploy/generate-nginx-config.sh
dc config --quiet
```

I generate the production file from the shared Nginx configuration so both environments use the same SPA routing, proxy headers, caching, response bodies and rate-limit zones. The script puts the Real IP directives at the top and writes the result to a Git-ignored file. [Real IP directives](../deploy/nginx.real-ip.conf), [Shared Nginx configuration](../frontend/nginx.conf)

I pinned the gateway so Nginx sees the same host-side peer address even if Docker recreates the network. Nginx accepts `CF-Connecting-IP` only from `172.18.0.1/32`, with recursive address selection turned off. This gives visitors separate rate-limit buckets by IP. Other bridge peers cannot supply a trusted client address, but host processes that use the same path as `cloudflared` share its gateway address. Keep Nginx on loopback and the backend unpublished so public requests pass through Cloudflare and the Nginx rate limits. If you change the gateway, update the exact trusted address and recheck client IP handling. [Nginx Real IP module](https://nginx.org/en/docs/http/ngx_http_realip_module.html)

## Start the application

Build both application images, then start PostgreSQL and Spring Boot. Compose waits for the database health check before it starts the backend.

```bash
dc build backend frontend &&
  dc up -d --no-build db backend
```

Once `backend` is running on the Compose network, test the generated Nginx file with the frontend image you just built. Nginx resolves `backend` from the `proxy_pass` directives when it loads the configuration, so the name needs to be available even during a syntax check. The one-off container uses the same read-only bind mount as the frontend and leaves the host port free. Start the frontend only after the check passes. [Docker Compose run](https://docs.docker.com/reference/cli/docker/compose/run/), [Nginx command-line options](https://nginx.org/en/docs/switches.html)

```bash
dc run --rm --no-deps -T frontend nginx -t &&
  dc up -d --no-build frontend
```

```bash
dc ps
dc exec -T frontend nginx -t
curl -fsS -o /dev/null http://127.0.0.1:5173/
```

Check that the database is healthy, the frontend is published only on `127.0.0.1:5173`, and the backend and database have no published ports. Spring Boot can still be applying migrations when Nginx first accepts traffic. Check `dc logs --tail=100 backend` for startup progress and verify an API request after startup.

## Configure Cloudflare Tunnel and HTTPS

For a fresh setup, create a remotely managed Cloudflare Tunnel. Publish `mytrackhub.eu` with `http://127.0.0.1:5173` as its origin service. Check that the dashboard creates the proxied tunnel DNS record and resolve any conflicting records for the hostname. Keep the VPS origin address out of public application DNS. Install `cloudflared` using Cloudflare's Linux package instructions. [Tunnel setup](https://developers.cloudflare.com/tunnel/get-started/), [Cloudflare package downloads](https://developers.cloudflare.com/tunnel/downloads/)

I already have an enabled `cloudflared.service` forwarding to `http://127.0.0.1:5173` in production. Keep the existing service and credentials if your tunnel is working. The optional token-file template below is for a fresh host with a remotely managed tunnel. It stores the token in a root-only file, relies on the package manager for updates and expects `/usr/bin/cloudflared` version 2025.4.0 or later. [Token-file service template](../deploy/cloudflared.service), [Cloudflared token-file option](https://developers.cloudflare.com/tunnel/reference/run-parameters/)

```bash
command -v cloudflared
cloudflared --version
sudo install -d -o root -g root -m 0700 /etc/cloudflared
sudo touch /etc/cloudflared/trackhub.token
sudo chown root:root /etc/cloudflared/trackhub.token
sudo chmod 0600 /etc/cloudflared/trackhub.token
sudoedit /etc/cloudflared/trackhub.token
sudo install -o root -g root -m 0644 deploy/cloudflared.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now cloudflared.service
systemctl is-enabled cloudflared.service
systemctl is-active cloudflared.service
```

In the editor, paste only the connector token. Keep it out of Git and command arguments. Under Cloudflare **SSL/TLS → Edge Certificates**, enable **Always Use HTTPS**, set **Minimum TLS Version** to **TLS 1.2**, and enable **TLS 1.3**. The origin remains HTTP on VPS loopback. [Cloudflare HTTPS and TLS settings](https://developers.cloudflare.com/use-cases/solutions/encrypt-all-keep-site-secure/)

### Verify the public deployment

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://mytrackhub.eu/
curl -fsS -o /dev/null https://mytrackhub.eu/
curl -sS -o /dev/null -w '%{http_code}\n' https://mytrackhub.eu/api/actuator/health
```

Expect an HTTP-to-HTTPS redirect, a successful HTTPS homepage response and HTTP `401` for an anonymous request to Actuator health. In the browser, use an authorized test account to check login, task operations and logout. If you need to check the Clash integration, make one valid player lookup. Check origin port isolation from a separate network using the VPS address from your private server records. Keep that address and any test credentials out of shared output.

## Update an existing deployment

1. Review the `main` commit you plan to deploy, any Compose changes and any new Flyway migrations. Record the currently deployed commit and create and verify a pre-release backup. Use a maintenance window if the update could interrupt service.
2. With the production checkout on `main`, pull a fast-forward update, regenerate the Nginx file and check the merged Compose configuration.

   ```bash
   git rev-parse --short HEAD
   git pull --ff-only origin main
   git rev-parse --short HEAD
   bash deploy/generate-nginx-config.sh
   dc config --quiet
   ```

3. Build the images and run the Nginx check before replacing any running containers. The existing `backend` must be running on the Compose network so Nginx can resolve its name. If the stack is stopped, start the database and backend first as in the fresh deployment procedure.

   ```bash
   dc build backend frontend &&
     dc run --rm --no-deps -T frontend nginx -t
   ```

4. Once the check passes, apply the database and backend configuration, then recreate the frontend. The generator atomically renames a new file over `deploy/nginx.production.conf`. The running container's bind mount still points to the old file. Recreating the frontend mounts the new file at the same path.

   ```bash
   dc up -d --no-build db backend &&
     dc up -d --no-build --no-deps --force-recreate frontend
   dc ps
   dc exec -T frontend nginx -t
   ```

5. Review the backend startup logs and repeat the loopback and public smoke checks, including an API request. A successful `nginx -t` confirms Nginx can load its configuration. Spring Boot can still be starting or running migrations, so verify that the API actually responds before calling the update complete.

If you're moving an existing VPS from its server-local override to the repository template, use one production override and check the bridge, project name and volume before switching files. Plan a maintenance window if you need to recreate the bridge.

### Database persistence and migrations

Compose mounts `trackhub_studytrack_data` (volume key `studytrack_data`) at `/var/lib/postgresql/data`. Keep the project name and volume when you deploy a new release or recreate the network. PostgreSQL reads `POSTGRES_DB`, `POSTGRES_USER` and `POSTGRES_PASSWORD` when it initializes a new data directory. Once the database exists, changing those values in `.env` has no effect on the existing database or its credentials.

Spring Boot runs Flyway migrations before Hibernate validates the schema. Check the migration logs and leave applied migration files intact. After an application rollback, the database still has the migrations that already ran. Before rolling back, check that the older release works with the current schema and make a separate recovery plan if needed. Keep the data volume through updates, rollbacks and troubleshooting. [Flyway migration files](../backend/src/main/resources/db/migration/)

## Automated backups and restore drills

The backup script uses the PostgreSQL 17 tools in `trackhub-db-1` to dump `trackhub` as `trackhub_user` in custom format. It uses `mktemp` to create a mode-`600` file under the root-owned, mode-`700` directory `/var/backups/trackhub`. A trap cleans up the temporary file if the backup fails. Once `pg_restore --list` succeeds, the script renames the file to `trackhub-auto-YYYYMMDD-HHMMSS.dump` using UTC. Only then does it remove backups older than 14 days by modification time. It matches the existing automated filename pattern, so temporary files and differently named manual backups stay outside retention. [Backup script](../deploy/trackhub-backup)

The oneshot service runs as root with `UMask=0077`. It requires `docker.service` and starts after it. The persistent timer calls `trackhub-backup.service` every day at 03:00 UTC and can catch up a missed run when it becomes active again. PostgreSQL may still be starting when a catch-up run begins. [Backup service](../deploy/trackhub-backup.service), [Backup timer](../deploy/trackhub-backup.timer), [systemd timer behavior](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html)

### Install, run and inspect

Create `/var/backups/trackhub` as `root:root` with mode `700` before starting the backup service.

```bash
bash -n deploy/trackhub-backup
sudo install -d -o root -g root -m 0700 /var/backups/trackhub
sudo install -o root -g root -m 0750 deploy/trackhub-backup /usr/local/sbin/trackhub-backup
sudo install -o root -g root -m 0644 deploy/trackhub-backup.service deploy/trackhub-backup.timer /etc/systemd/system/
sudo systemd-analyze verify /etc/systemd/system/trackhub-backup.service /etc/systemd/system/trackhub-backup.timer
sudo systemctl daemon-reload
sudo systemctl start trackhub-backup.service
sudo systemctl enable --now trackhub-backup.timer
systemctl list-timers --all trackhub-backup.timer
sudo journalctl -u trackhub-backup.service -n 50 --no-pager
sudo ls -l /var/backups/trackhub
```

Start the service for manual backups so they run the same way as scheduled backups. Check the result in the journal and confirm the archive permissions without opening the archive. A successful oneshot service normally returns to `inactive` when it finishes.

### Restore into a separate temporary database

Get approval for the drill and check available disk space. Use a trusted host with PostgreSQL 17 tools and treat the archive as sensitive production data. The example creates a separate, timestamped database inside the existing database container and leaves the application connected to its production database. To run the drill on an isolated host, set up a PostgreSQL 17 instance and create the roles the archive needs first. A single-database dump omits cluster-wide roles. [PostgreSQL dump and restore](https://www.postgresql.org/docs/17/app-pgrestore.html)

Run the following in a root Bash shell on the VPS so redirection can read the restricted backup file. Replace the filename with an existing archive.

```bash
(
  set -euo pipefail
  backup=/var/backups/trackhub/trackhub-auto-YYYYMMDD-HHMMSS.dump
  restore_db="trackhub_restore_$(date -u +%Y%m%d%H%M%S)"
  test -s "$backup"

  docker exec -i trackhub-db-1 pg_restore --list < "$backup" > /dev/null
  docker exec trackhub-db-1 createdb --no-password --username=trackhub_user \
    --maintenance-db=postgres --template=template0 "$restore_db"
  docker exec -i trackhub-db-1 pg_restore --no-password --username=trackhub_user \
    --dbname="$restore_db" --single-transaction --exit-on-error < "$backup"
  docker exec trackhub-db-1 psql -X -w -U trackhub_user -d "$restore_db" \
    -v ON_ERROR_STOP=1 \
    -c "SELECT count(*) FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE';" \
    -c 'SELECT count(*) FROM public.users;' \
    -c 'SELECT count(*) FROM public.task;'
)
```

Record the result and compare a few table counts with the expected snapshot or a production count taken at a comparable point in time. Live counts can change after the dump. After the drill, use the exact temporary database name when arranging its approved cleanup.

`pg_restore --list` checks that the archive's table of contents is readable. A restore drill also reads the data and loads the schema and rows into PostgreSQL. When I tested a production backup, the restored database contained 23 public tables and the counts I checked matched production. I also transferred a manual backup to a separate local computer and verified it with SHA-256. For another transfer, use a protected channel and restricted storage on both machines. Compare the `sha256sum` of the archive at each end to check that the file arrived intact.

## Restart and troubleshooting

At boot, Docker restarts previously running containers under `unless-stopped`. If you stopped a container deliberately, start it yourself when you want it back. The enabled `cloudflared` service reconnects and the backup timer resumes. Compose enforces startup order during Compose operations. After a reboot, check backend readiness and make an API request through the public hostname. When I tested a server reboot, TrackHub recovered without manual container startup.

| Symptom or check | Command or action |
| --- | --- |
| Service state and port mappings | `dc ps` and `sudo ss -lntp`. Verify the frontend binds IPv4 loopback and the database and backend have no published ports. |
| Database readiness or migration failure | `dc exec -T db pg_isready -U trackhub_user -d trackhub` and `dc logs --tail=100 db backend`. Review the Flyway error before retrying. |
| Public HTTP 502 | Check `systemctl is-active cloudflared.service`, the tunnel's dashboard status and the loopback URL. If the homepage works and API calls fail, inspect Nginx and backend logs. |
| Nginx configuration, upstream or rate limits | `dc exec -T frontend nginx -t` and `dc logs --tail=100 frontend`. Confirm the gateway and trusted IP agree and the frontend has mounted the latest generated file. |
| Bridge or persistent volume | `sudo docker network inspect trackhub_default --format '{{range .IPAM.Config}}{{println .Subnet .Gateway}}{{end}}'` and `sudo docker volume inspect trackhub_studytrack_data --format '{{.Name}}'`. |
| Backup or storage issues | `sudo journalctl -u trackhub-backup.service -n 50 --no-pager`, `systemctl list-timers --all trackhub-backup.timer` and `df -h /var/backups/trackhub`. |
| Clash lookup fails | Check provider key validity and whether the authorized outbound IP still matches the VPS egress. |

Read logs locally. Before sharing an excerpt, redact credentials, client addresses and private application data.

## Completed production checks

These are the results I recorded during the deployment and release checks. The repository templates were checked separately with Bash syntax checks, Compose validation using dummy values, and backup tests with mocked PostgreSQL commands and isolated retention fixtures.

| Area | Completed checks |
| --- | --- |
| Build and automation | 112 backend tests passed, 21 frontend tests passed, ESLint reported zero findings and the production build succeeded. |
| Accounts and tasks | Registration, login and logout. Task creation, completion, priority, due date, deletion and persistence. |
| Clash of Clans | Player lookup and browser-local saved players. |
| Rate limiting | Login, registration and player lookup limits, independent IP buckets and rejection of forged Cloudflare client-IP headers on the tested request path. |
| Network isolation | External IPv4 port isolation and internal IPv6 listener and firewall inspection. |
| Task ownership | Cross-account task list and statistics isolation. Cross-account completion, priority, due date and deletion requests returned `404 TASK_NOT_FOUND`. The original task remained unchanged. |
| Actuator | Anonymous requests returned `401`. Authenticated requests to sensitive endpoints returned `404`. Authenticated health and discovery endpoints exposed only basic health-related information. |
| Recovery | Database backup and restore, Docker network recreation with the same gateway and database volume, and successful functionality after a server reboot with no manual container startup. |

## Known limitations

- Automated backups remain on the same VPS. Off-server transfers are manual.
- Backup failure notifications and retries are still pending. I have yet to observe the first scheduled overnight run or retention expiry on the VPS.
- I inspected IPv6 listeners and firewall settings on the VPS. External IPv6 reachability testing is still pending.
- The deployment runs on a single server without high availability.
- Rate limiting uses local per-IP Nginx buckets. Distributed and account-based limits are deferred.
- A comprehensive security, dependency and licensing audit is deferred.
- Privacy and legal requirements need further review before promoting public registrations.
