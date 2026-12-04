# TrackHub in Produktion

[English](DEPLOYMENT.md) | [Deutsch](DEPLOYMENT.de.md)

Ich habe TrackHub auf einem Contabo Cloud VPS mit 4 vCPU, 8 GB RAM und einer 100-GB-SSD eingerichtet. Dort laufen Ubuntu 24.04 LTS, Docker Engine, Docker Compose und ein Cloudflare Tunnel, den systemd verwaltet. Releases für Produktion deploye ich von `main`. Hier halte ich fest, wie ich den Server eingerichtet habe, warum ich mich an manchen Stellen so entschieden habe und wie du das Deployment nachbauen und warten kannst. [https://mytrackhub.eu](https://mytrackhub.eu)

## Architektur

```mermaid
flowchart LR
    Browser -->|"HTTPS"| Edge["Cloudflare DNS und HTTPS-Edge"]
    Edge -->|"Verschlüsselter Cloudflare Tunnel"| Connector["cloudflared auf dem VPS"]
    Connector -->|"HTTP an 127.0.0.1:5173"| Frontend["Nginx · React SPA"]
    Frontend -->|"/api/* · backend:8080"| Backend["Spring Boot · Java 21"]
    Backend -->|"db:5432"| DB[("PostgreSQL 17")]
    Backend -->|"HTTPS · serverseitiger API-Key"| Clash["Clash of Clans API"]
```

Ich veröffentliche nur Nginx, und zwar auf IPv4-Loopback. So kommen öffentliche Anfragen über den Tunnel bei Nginx an und unterliegen dort dem Rate Limiting. Spring Boot und PostgreSQL kommunizieren im Compose-Bridge-Netzwerk und haben keine veröffentlichten Host-Ports. Cloudflare übernimmt das öffentliche HTTPS. Der Dienst `cloudflared` baut die Verbindung vom VPS aus auf und leitet Anfragen an den lokalen Loopback-Port weiter.

Nginx liefert den React-Build aus und unterstützt clientseitige Routen. Bei API-Anfragen entfernt Nginx den Präfix `/api` und leitet die Anfrage an Spring Boot weiter.

Spring Security übernimmt die zustandslose JWT-Authentifizierung, und Passwörter werden mit BCrypt gehasht. Abfragen für Tasks sind auf das jeweilige Konto beschränkt. Der Clash API-Key bleibt in Spring Boot. Im Portal des Anbieters habe ich ihn auf die öffentliche IP-Adresse für ausgehende Verbindungen des VPS beschränkt.

## VPS vorbereiten

Verwende für Deployments ein normales Benutzerkonto mit sudo-Zugriff und einem öffentlichen SSH-Schlüssel. Halte die Konsole deines Anbieters griffbereit, während du die Zugriffseinstellungen änderst. Installiere bei Bedarf Git, curl, OpenSSL und UFW. Füge `mytrackhub.eu` zu dem Cloudflare-Konto hinzu, das DNS und Tunnel verwalten soll.

```bash
sudo apt update
sudo apt install git curl openssl ufw unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
systemctl list-timers --all apt-daily-upgrade.timer
```

In Produktion habe ich automatische Ubuntu-Sicherheitsupdates aktiviert. Aktiviere sie auf einem neuen Host bei der Abfrage und prüfe die Paketquellen und den Zeitplan unter `/etc/apt/apt.conf.d/`. Plane Zeit für notwendige Neustarts und Updates der Docker-Pakete ein. [Automatische Updates unter Ubuntu](https://documentation.ubuntu.com/server/how-to/software/automatic-updates/)

### SSH und Firewall

Füge deinen öffentlichen Schlüssel zur Datei `~/.ssh/authorized_keys` des Deployment-Kontos hinzu. Teste die Anmeldung mit dem Schlüssel in einer zweiten Sitzung. Lege diese Einstellungen bei einer Ubuntu-Standardinstallation in einer früh geladenen Drop-in-Datei wie `/etc/ssh/sshd_config.d/00-trackhub.conf` ab. Prüfe, welche vorhandenen Drop-ins und `Match`-Blöcke für das Deployment-Konto gelten.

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

Lass die ursprüngliche Sitzung offen, bis du dich mit deinem Schlüssel erneut verbinden kannst. [OpenSSH-Server unter Ubuntu einrichten](https://documentation.ubuntu.com/server/how-to/security/openssh-server/)

Erlaube das Profil `OpenSSH`, bevor du UFW aktivierst. Wenn SSH auf einem anderen Port läuft, gib den konfigurierten Port frei. Prüfe die bestehenden Regeln, damit eingehend nur SSH erlaubt ist. Wenn IPv6 am Host aktiv ist, prüfe, ob UFW auch dafür greift. Der Tunnel baut die Verbindung nach außen auf. Eingehende HTTP- oder HTTPS-Ports brauchst du dafür nicht freizugeben. [Firewall unter Ubuntu konfigurieren](https://documentation.ubuntu.com/server/how-to/security/firewalls/)

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw default deny routed
sudo ufw allow OpenSSH
sudo ufw enable
sudo ufw status verbose
```

### Docker Engine und Compose

Installiere `docker-ce`, `docker-ce-cli`, `containerd.io`, `docker-buildx-plugin` und `docker-compose-plugin` aus dem offiziellen Ubuntu-APT-Repository von Docker. Verwende eine unterstützte Version von Docker Engine ab 28.0.0. Bei älteren Versionen konnten andere Hosts im selben lokalen Netzwerksegment auf Ports zugreifen, die auf Loopback veröffentlicht waren. Veröffentlichte Docker-Ports können außerdem die UFW-Filterung umgehen. Prüfe daher die Port-Bindings in Compose. Die Java- und Node-Builds laufen in Docker. [Docker Engine unter Ubuntu installieren](https://docs.docker.com/engine/install/ubuntu/), [Ports mit Docker veröffentlichen](https://docs.docker.com/engine/network/port-publishing/)

```bash
sudo systemctl enable --now docker.service
sudo docker version
sudo docker compose version
```

## Release auschecken und konfigurieren

Klone das Repository auf einem neuen VPS mit dem Deployment-Konto. Bei einem Update verwendest du den bestehenden Checkout und behältst Projektnamen, Datenbank-Zugangsdaten und Volume bei.

```bash
git clone --branch main --single-branch https://github.com/ic23b050/trackhub.git "$HOME/trackhub"
cd "$HOME/trackhub"
git rev-parse --short HEAD
```

Deploye ein Release von `main`, das den Override für Produktion enthält. Führe die weiteren Compose-Befehle im Hauptverzeichnis des Repositorys aus. [Compose-Override für Produktion](../deploy/compose.production.yaml)

### Umgebung und Secrets

Lege die Produktionswerte in der `.env` im Hauptverzeichnis des Repositorys auf dem Server ab. Git ignoriert die Datei. Sie soll dem Deployment-Konto gehören und die Dateirechte `600` haben. Dieselben Variablen findest du in der Vorlage im Repository. [`.env.example`](../.env.example)

| Variable | Wert oder Quelle in Produktion |
| --- | --- |
| `COMPOSE_PROJECT_NAME` | `trackhub` |
| `POSTGRES_DB` | `trackhub` |
| `POSTGRES_USER` | `trackhub_user` |
| `POSTGRES_PASSWORD` | Separat erzeugtes PostgreSQL-Passwort |
| `JWT_SECRET` | Separat erzeugter Signaturschlüssel mit mindestens 32 Byte in UTF-8 |
| `JWT_EXPIRATION` | `3600000` Millisekunden (eine Stunde) |
| `CLASH_API_KEY` | Key aus dem Entwicklerportal von Clash of Clans, beschränkt auf die öffentliche IP-Adresse für ausgehende Verbindungen des VPS |

Führe diesen Bash-Block bei einer Neueinrichtung ohne Shell-Tracing aus. Er erzeugt zwei unabhängige Zufallswerte mit je 32 Byte, kodiert sie als Hex-Zeichenfolge und überschreibt keine bestehende `.env`.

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

Trage `CLASH_API_KEY` in einem privaten Editor ein. Halte Secrets aus Shell-Argumenten, Screenshots, Logs und Support-Tickets heraus. Prüfe den Dateieigentümer und die Rechte mit `stat -c '%a %U %n' .env` und kontrolliere mit `git check-ignore .env`, ob Git die Datei ignoriert. Mit `config --quiet` prüfst du, ob Compose alle erforderlichen Werte hat, ohne sie auszugeben.

### Compose und Nginx

Definiere diese Hilfsfunktion in jeder Shell, in der du ein Deployment ausführst.

```bash
dc() {
  sudo docker compose --env-file .env -f compose.yaml -f deploy/compose.production.yaml "$@"
}
```

Compose löst relative Pfade ausgehend von der ersten Datei auf. Hier bindet der Override `./deploy/nginx.production.conf` aus dem Hauptverzeichnis des Repositorys schreibgeschützt unter `/etc/nginx/conf.d/default.conf` ein. Er setzt für alle drei Dienste `restart: unless-stopped` und erlaubt `https://mytrackhub.eu` als CORS-Origin für das Backend. Die Bridge verwendet das Subnetz `172.18.0.0/16` und das Gateway `172.18.0.1`. Prüfe vor dem ersten Deployment, ob es Konflikte mit vorhandenen Docker-Netzwerken oder Host-Routen gibt. [Pfadauflösung bei Compose-Overrides](https://docs.docker.com/compose/how-tos/multiple-compose-files/merge/)

```bash
bash deploy/generate-nginx-config.sh
dc config --quiet
```

Ich generiere die Datei für Produktion aus der gemeinsamen Nginx-Konfiguration. Damit verwenden beide Umgebungen dasselbe SPA-Routing, dieselben Proxy-Header, dieselben Cache-Regeln, dieselben Antwortinhalte und dieselben Zonen für Rate Limiting. Das Skript setzt die Real-IP-Direktiven an den Anfang und schreibt das Ergebnis in eine Datei, die Git ignoriert. [Real-IP-Direktiven](../deploy/nginx.real-ip.conf), [Gemeinsame Nginx-Konfiguration](../frontend/nginx.conf)

Ich habe das Gateway festgelegt, damit Nginx dieselbe Gegenstellenadresse vom Host sieht, auch wenn Docker das Netzwerk neu erstellt. Nginx akzeptiert `CF-Connecting-IP` ausschließlich von `172.18.0.1/32` und verwendet keine rekursive Adressauswahl. So greift das Rate Limiting getrennt pro Besucher-IP. Andere Teilnehmer im Bridge-Netzwerk können keine vertrauenswürdige Client-Adresse übergeben. Host-Prozesse, die denselben Weg wie `cloudflared` nehmen, teilen sich aber dessen Gateway-Adresse. Lass Nginx auf Loopback und das Backend ohne veröffentlichten Port, damit öffentliche Anfragen Cloudflare und das Rate Limiting in Nginx durchlaufen. Wenn du das Gateway änderst, passe die exakt erlaubte Adresse an und prüfe erneut, wie die Client-IP übernommen wird. [Nginx Real IP Module](https://nginx.org/en/docs/http/ngx_http_realip_module.html)

## Anwendung starten

Baue beide Anwendungsimages und starte dann PostgreSQL und Spring Boot. Compose wartet auf den Healthcheck der Datenbank, bevor es das Backend startet.

```bash
dc build backend frontend &&
  dc up -d --no-build db backend
```

Sobald `backend` im Compose-Netzwerk läuft, prüfst du die generierte Nginx-Datei mit dem gerade gebauten Frontend-Image. Beim Laden der Konfiguration löst Nginx den Namen `backend` aus den `proxy_pass`-Direktiven auf. Deshalb muss der Name schon bei der Syntaxprüfung verfügbar sein. Der kurzlebige Testcontainer verwendet denselben schreibgeschützten Bind Mount wie das Frontend und belegt keinen Host-Port. Starte das Frontend erst, wenn die Prüfung erfolgreich war. [Docker Compose run](https://docs.docker.com/reference/cli/docker/compose/run/), [Nginx-Kommandozeilenoptionen](https://nginx.org/en/docs/switches.html)

```bash
dc run --rm --no-deps -T frontend nginx -t &&
  dc up -d --no-build frontend
```

```bash
dc ps
dc exec -T frontend nginx -t
curl -fsS -o /dev/null http://127.0.0.1:5173/
```

Prüfe, ob die Datenbank bereit ist, das Frontend ausschließlich auf `127.0.0.1:5173` veröffentlicht ist und Backend und Datenbank keine veröffentlichten Ports haben. Wenn Nginx die ersten Anfragen annimmt, kann Spring Boot noch Migrationen ausführen. Verfolge den Start mit `dc logs --tail=100 backend` und prüfe danach eine API-Anfrage.

## Cloudflare Tunnel und HTTPS einrichten

Erstelle bei einer Neueinrichtung einen remote verwalteten Cloudflare Tunnel. Veröffentliche `mytrackhub.eu` mit `http://127.0.0.1:5173` als Origin-Dienst. Prüfe, ob das Dashboard den DNS-Eintrag für den Tunnel mit aktivem Proxy anlegt, und löse Konflikte mit bestehenden Einträgen für denselben Hostnamen. Die Origin-IP des VPS soll nicht im öffentlichen DNS der Anwendung stehen. Installiere `cloudflared` nach Cloudflares Anleitung für Linux-Pakete. [Tunnel einrichten](https://developers.cloudflare.com/tunnel/get-started/), [Cloudflare-Pakete](https://developers.cloudflare.com/tunnel/downloads/)

In Produktion läuft bei mir bereits ein aktivierter `cloudflared.service`, der an `http://127.0.0.1:5173` weiterleitet. Wenn dein Tunnel funktioniert, behalte den vorhandenen Dienst und seine Zugangsdaten bei. Die optionale Vorlage unten ist für einen neuen Host mit remote verwaltetem Tunnel gedacht. Sie speichert das Token in einer Datei, auf die nur root Zugriff hat, und nutzt den Paketmanager für Updates. Sie setzt `/usr/bin/cloudflared` ab Version 2025.4.0 voraus. [Dienstvorlage mit Token-Datei](../deploy/cloudflared.service), [Token-Datei in Cloudflared](https://developers.cloudflare.com/tunnel/reference/run-parameters/)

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

Füge im Editor nur das Connector-Token ein. Halte es aus Git und aus Kommandozeilenargumenten heraus. Aktiviere in Cloudflare unter **SSL/TLS → Edge Certificates** die Option **Always Use HTTPS**. Setze **Minimum TLS Version** auf **TLS 1.2** und aktiviere **TLS 1.3**. Der Origin bleibt über HTTP auf der Loopback-Schnittstelle des VPS erreichbar. [HTTPS- und TLS-Einstellungen in Cloudflare](https://developers.cloudflare.com/use-cases/solutions/encrypt-all-keep-site-secure/)

### Öffentliches Deployment prüfen

```bash
curl -sS -o /dev/null -w '%{http_code}\n' http://mytrackhub.eu/
curl -fsS -o /dev/null https://mytrackhub.eu/
curl -sS -o /dev/null -w '%{http_code}\n' https://mytrackhub.eu/api/actuator/health
```

Erwarte eine Weiterleitung von HTTP auf HTTPS, eine erfolgreiche Antwort der Startseite über HTTPS und HTTP `401` bei einer anonymen Anfrage an den Actuator-Health-Endpunkt. Prüfe im Browser mit einem autorisierten Testkonto die Anmeldung, Änderungen an Tasks und die Abmeldung. Wenn du die Clash-Integration prüfen musst, genügt eine gültige Spielerabfrage. Prüfe aus einem separaten Netzwerk, ob die Origin-Ports von außen abgeschottet sind. Verwende dafür die VPS-Adresse aus deiner privaten Serverdokumentation. Halte die Adresse und etwaige Test-Zugangsdaten aus geteilten Ausgaben heraus.

## Bestehendes Deployment aktualisieren

1. Prüfe den `main`-Commit, den du deployen willst, sowie Änderungen an Compose und neue Flyway-Migrationen. Notiere den aktuell deployten Commit und erstelle und überprüfe ein Backup vor dem Release. Plane ein Wartungsfenster, falls das Update den Betrieb unterbrechen könnte.
2. Führe im Produktions-Checkout auf `main` ein Fast-Forward-Update durch, generiere die Nginx-Datei erneut und prüfe die zusammengeführte Compose-Konfiguration.

   ```bash
   git rev-parse --short HEAD
   git pull --ff-only origin main
   git rev-parse --short HEAD
   bash deploy/generate-nginx-config.sh
   dc config --quiet
   ```

3. Baue die Images und prüfe Nginx, bevor du laufende Container ersetzt. Der vorhandene Dienst `backend` muss im Compose-Netzwerk laufen, damit Nginx seinen Namen auflösen kann. Wenn der Stack gestoppt ist, starte zuerst die Datenbank und das Backend wie bei einer Neueinrichtung.

   ```bash
   dc build backend frontend &&
     dc run --rm --no-deps -T frontend nginx -t
   ```

4. Wenn die Prüfung erfolgreich war, übernimm die Konfiguration für Datenbank und Backend und erstelle danach den Frontend-Container neu. Der Generator ersetzt `deploy/nginx.production.conf` atomar, indem er die neue Datei auf denselben Pfad umbenennt. Der Bind Mount des laufenden Containers verweist weiterhin auf die alte Datei. Beim Neuerstellen bindet der Frontend-Container die neue Datei am selben Pfad ein.

   ```bash
   dc up -d --no-build db backend &&
     dc up -d --no-build --no-deps --force-recreate frontend
   dc ps
   dc exec -T frontend nginx -t
   ```

5. Prüfe die Startlogs des Backends und wiederhole die kurzen Funktionstests über Loopback und den öffentlichen Hostnamen, einschließlich einer API-Anfrage. Ein erfolgreiches `nginx -t` bestätigt, dass Nginx seine Konfiguration laden kann. Spring Boot kann zu diesem Zeitpunkt noch starten oder Migrationen ausführen. Prüfe daher, ob die API tatsächlich antwortet, bevor du das Update abschließt.

Wenn du einen bestehenden VPS vom serverlokalen Override auf die Repository-Vorlage umstellst, verwende nur einen Override für Produktion. Prüfe Bridge, Projektnamen und Volume, bevor du die Datei wechselst. Plane ein Wartungsfenster ein, wenn du die Bridge neu erstellen musst.

### Datenhaltung und Migrationen

Compose bindet `trackhub_studytrack_data` (Volume-Schlüssel `studytrack_data`) unter `/var/lib/postgresql/data` ein. Behalte den Projektnamen und das Volume bei, wenn du ein neues Release deployst oder das Netzwerk neu erstellst. PostgreSQL liest `POSTGRES_DB`, `POSTGRES_USER` und `POSTGRES_PASSWORD` bei der Initialisierung eines neuen Datenverzeichnisses. Sobald die Datenbank existiert, wirken sich Änderungen an diesen Werten in `.env` weder auf die Datenbank noch auf ihre Zugangsdaten aus.

Spring Boot führt die Flyway-Migrationen aus, bevor Hibernate das Schema prüft. Kontrolliere die Migrationslogs und lass bereits angewandte Migrationsdateien unverändert. Nach einem Rollback der Anwendung bleiben die ausgeführten Migrationen in der Datenbank bestehen. Prüfe vor dem Rollback, ob das ältere Release mit dem aktuellen Schema funktioniert, und plane bei Bedarf eine separate Wiederherstellung. Behalte das Daten-Volume bei Updates, Rollbacks und der Fehlersuche. [Flyway-Migrationsdateien](../backend/src/main/resources/db/migration/)

## Automatische Backups und Wiederherstellungstests

Das Backup-Skript verwendet die PostgreSQL-17-Werkzeuge in `trackhub-db-1`, um `trackhub` als `trackhub_user` im Custom-Format zu sichern. Es erstellt mit `mktemp` eine Datei mit den Rechten `600` unter `/var/backups/trackhub`. Das Verzeichnis gehört root und hat die Rechte `700`. Wenn das Backup fehlschlägt, räumt ein Trap die temporäre Datei weg. Sobald `pg_restore --list` erfolgreich war, benennt das Skript die Datei in `trackhub-auto-YYYYMMDD-HHMMSS.dump` um. Der Zeitstempel verwendet UTC. Erst danach löscht es Backups, deren Änderungszeitpunkt mehr als 14 Tage zurückliegt. Dabei berücksichtigt es nur Dateinamen nach dem bestehenden Muster für automatische Backups. Temporäre Dateien und anders benannte manuelle Backups bleiben erhalten. [Backup-Skript](../deploy/trackhub-backup)

Der Oneshot-Dienst läuft als root mit `UMask=0077`. Er setzt `docker.service` voraus und startet danach. Der persistente Timer ruft `trackhub-backup.service` täglich um 03:00 UTC auf. Wenn er wieder aktiv wird, kann er einen versäumten Lauf nachholen. PostgreSQL kann beim Start eines solchen Laufs noch hochfahren. [Backup-Dienst](../deploy/trackhub-backup.service), [Backup-Timer](../deploy/trackhub-backup.timer), [Verhalten von systemd-Timern](https://www.freedesktop.org/software/systemd/man/latest/systemd.timer.html)

### Installieren, ausführen und prüfen

Lege `/var/backups/trackhub` mit `root:root` als Eigentümer und Gruppe und den Rechten `700` an, bevor du den Backup-Dienst startest.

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

Starte für manuelle Backups denselben Dienst, den auch der Timer verwendet. Prüfe das Ergebnis im Journal und kontrolliere die Zugriffsrechte der Archive, ohne sie zu öffnen. Ein erfolgreicher Oneshot-Dienst wechselt nach dem Lauf normalerweise wieder auf `inactive`.

### Backup in einer separaten temporären Datenbank wiederherstellen

Hol dir die Freigabe für den Test und prüfe den verfügbaren Speicherplatz. Verwende einen vertrauenswürdigen Host mit PostgreSQL-17-Werkzeugen und behandle das Archiv als sensible Produktionsdaten. Das Beispiel erstellt im bestehenden Datenbank-Container eine separate Datenbank mit Zeitstempel im Namen. Die Anwendung bleibt mit ihrer Produktionsdatenbank verbunden. Für den Test auf einem isolierten Host richtest du zuerst eine PostgreSQL-17-Instanz ein und erstellst die Rollen, die das Archiv benötigt. Der Dump einer einzelnen Datenbank enthält keine Rollen auf Cluster-Ebene. [PostgreSQL-Backup und Wiederherstellung](https://www.postgresql.org/docs/17/app-pgrestore.html)

Führe den folgenden Block in einer Bash-Shell als root auf dem VPS aus, damit die Eingabeumleitung die geschützte Backup-Datei lesen kann. Ersetze den Dateinamen durch den eines vorhandenen Archivs.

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

Halte das Ergebnis fest und vergleiche die Zeilenanzahl einiger Tabellen mit dem erwarteten Snapshot oder mit Werten aus der Produktion von einem vergleichbaren Zeitpunkt. Die aktuellen Werte in Produktion können sich seit dem Dump geändert haben. Wenn du nach dem Test die freigegebene Bereinigung veranlasst, verwende den exakten Namen der temporären Datenbank.

`pg_restore --list` prüft, ob das Inhaltsverzeichnis des Archivs lesbar ist. Bei einem Wiederherstellungstest liest PostgreSQL auch die Daten und stellt Schema und Tabelleninhalte wieder her. Als ich ein Produktionsbackup eingespielt habe, enthielt die wiederhergestellte Datenbank 23 Tabellen im Schema `public`. Die von mir geprüften Zeilenanzahlen stimmten mit den Werten in Produktion überein. Ich habe auch ein manuelles Backup auf einen separaten lokalen Rechner übertragen und per SHA-256 geprüft. Verwende bei einer weiteren Übertragung einen geschützten Kanal und beschränke die Zugriffsrechte auf beiden Rechnern. Vergleiche die Ausgabe von `sha256sum` für das Archiv auf beiden Seiten, um zu prüfen, ob die Datei unverändert angekommen ist.

## Neustart und Fehlersuche

Beim Hochfahren startet Docker dank `unless-stopped` die zuvor laufenden Container wieder. Wenn du einen Container absichtlich gestoppt hast, starte ihn selbst, sobald du ihn wieder brauchst. Der aktivierte Dienst `cloudflared` verbindet sich erneut, und der Backup-Timer läuft weiter. Compose hält die Startreihenfolge ein, wenn du die Dienste mit Compose startest. Prüfe nach einem Neustart, ob das Backend bereit ist, und sende eine API-Anfrage über den öffentlichen Hostnamen. Beim getesteten Serverneustart lief TrackHub anschließend wieder, ohne dass ich Container manuell starten musste.

| Symptom oder Prüfung | Befehl oder Vorgehen |
| --- | --- |
| Status der Dienste und Port-Bindings | `dc ps` und `sudo ss -lntp`. Prüfe, ob das Frontend an IPv4-Loopback gebunden ist und Datenbank und Backend keine veröffentlichten Ports haben. |
| Datenbank noch nicht bereit oder Migration fehlgeschlagen | `dc exec -T db pg_isready -U trackhub_user -d trackhub` und `dc logs --tail=100 db backend`. Schau dir den Flyway-Fehler an, bevor du es erneut versuchst. |
| HTTP 502 über den öffentlichen Hostnamen | Prüfe `systemctl is-active cloudflared.service`, den Tunnelstatus im Dashboard und die Loopback-URL. Wenn die Startseite funktioniert, aber API-Anfragen fehlschlagen, schau in die Nginx- und Backend-Logs. |
| Nginx-Konfiguration, Upstream oder Rate Limiting | `dc exec -T frontend nginx -t` und `dc logs --tail=100 frontend`. Prüfe, ob das Gateway und die vertrauenswürdige IP übereinstimmen und das Frontend die zuletzt generierte Datei eingebunden hat. |
| Bridge oder persistentes Volume | `sudo docker network inspect trackhub_default --format '{{range .IPAM.Config}}{{println .Subnet .Gateway}}{{end}}'` und `sudo docker volume inspect trackhub_studytrack_data --format '{{.Name}}'`. |
| Probleme mit Backups oder Speicherplatz | `sudo journalctl -u trackhub-backup.service -n 50 --no-pager`, `systemctl list-timers --all trackhub-backup.timer` und `df -h /var/backups/trackhub`. |
| Clash-Spielersuche schlägt fehl | Prüfe, ob der API-Key beim Anbieter gültig ist und die freigegebene öffentliche IP noch mit der ausgehenden IP des VPS übereinstimmt. |

Lies Logs lokal. Entferne Zugangsdaten, Client-Adressen und private Anwendungsdaten, bevor du Auszüge weitergibst.

## Abgeschlossene Prüfungen in Produktion

Diese Ergebnisse habe ich beim Deployment und bei der Release-Prüfung festgehalten. Die Vorlagen im Repository habe ich separat geprüft: die Bash-Syntax, die Compose-Konfiguration mit Dummy-Werten sowie das Backup mit simulierten PostgreSQL-Befehlen und isolierten Testdateien für die Aufbewahrungsregeln.

| Bereich | Abgeschlossene Prüfungen |
| --- | --- |
| Build und automatisierte Tests | 112 Backend-Tests und 21 Frontend-Tests waren erfolgreich. ESLint meldete keine Beanstandungen, und der Produktionsbuild war erfolgreich. |
| Konten und Tasks | Registrierung, Anmeldung und Abmeldung. Tasks anlegen, erledigen, priorisieren, mit einem Fälligkeitsdatum versehen, löschen und dauerhaft speichern. |
| Clash of Clans | Spielersuche und im Browser gespeicherte Spieler. |
| Rate Limiting | Limits für Anmeldung, Registrierung und Spielersuche, getrennte Limits pro IP und Ablehnung gefälschter Cloudflare-Client-IP-Header auf dem getesteten Anfragepfad. |
| Netzwerkisolation | Von außen geprüfte IPv4-Port-Isolation. Auf dem VPS geprüfte IPv6-Listener und Firewall-Regeln. |
| Zugriff auf Tasks | Task-Listen und Statistiken blieben zwischen Konten getrennt. Versuche, Tasks aus einem anderen Konto zu erledigen, ihre Priorität oder Fälligkeit zu ändern oder sie zu löschen, lieferten `404 TASK_NOT_FOUND`. Der ursprüngliche Task blieb unverändert. |
| Actuator | Anonyme Anfragen lieferten `401`. Mit Anmeldung lieferten sensible Endpunkte `404`. Die mit Anmeldung erreichbaren Health- und Discovery-Endpunkte gaben nur grundlegende Informationen zum Zustand der Anwendung aus. |
| Wiederherstellung | Backup und Wiederherstellung der Datenbank, Neuerstellen des Docker-Netzwerks mit demselben Gateway und Datenbank-Volume sowie erfolgreicher Betrieb nach einem Serverneustart ohne manuellen Containerstart. |

## Bekannte Einschränkungen

- Automatische Backups bleiben auf demselben VPS. Auf einen anderen Rechner übertrage ich sie manuell.
- Benachrichtigungen bei Backup-Fehlern und automatische Wiederholungsversuche stehen noch aus. Den ersten geplanten nächtlichen Lauf und das tatsächliche Löschen abgelaufener Backups auf dem VPS habe ich noch nicht beobachtet.
- Ich habe die IPv6-Listener und Firewall-Einstellungen auf dem VPS geprüft. Ob der Host von außen über IPv6 erreichbar ist, habe ich noch nicht geprüft.
- Das Deployment läuft auf einem einzelnen Server und bietet keine Hochverfügbarkeit.
- Nginx setzt das Rate Limiting lokal pro IP um. Verteiltes oder kontobasiertes Rate Limiting steht noch aus.
- Eine umfassende Prüfung von Sicherheit, Abhängigkeiten und Lizenzen steht noch aus.
- Datenschutz und rechtliche Anforderungen müssen noch genauer geprüft werden, bevor ich öffentliche Registrierungen aktiv bewerbe.
