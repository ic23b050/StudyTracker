# TrackHub

[English](README.md) | [Deutsch](README.de.md)

**Live site** · [https://mytrackhub.eu](https://mytrackhub.eu)

I built TrackHub as a personal full-stack project to put Java, Spring Boot, React, PostgreSQL, application security and deployment into practice. The **Task Tracker** lets you manage your own tasks, and the **Clash of Clans Tracker** lets you look up players by tag. Both support light and dark themes.

TrackHub supports English and Austrian German through a custom React Context translation system. The language switcher remembers your selection in this browser.

[GitHub repository](https://github.com/ic23b050/trackhub)

## Screenshots

### Task Tracker in dark mode

![TrackHub Task Tracker dashboard with a 30% completion rate, a progress bar, and task priority and due-date indicators](docs/screenshots/task-tracker.png)

### Clash of Clans tracker in light mode

![TrackHub Clash of Clans tracker showing two player cards with Home Village, Builder Base, combat, and donation statistics](docs/screenshots/coc-tracker.png)

## What works today

### Public homepage · `/`

- Browse the project and open full-size screenshots with the keyboard. The homepage has sticky navigation, and the screenshot viewer supports zoom and restores focus and scroll position when it closes.
- You can sign out from the homepage. If you already have a saved session, the app waits until you open a tracker to load your profile.

### Task Tracker · `/tasks`

- Register and sign in to create, complete, reopen or delete your own tasks. Tasks persist in PostgreSQL.
- See total, open and completed counts, along with a completion percentage and progress bar.
- Set a low, medium or high priority and an optional due date. Dates follow your local calendar and show labels such as **Overdue**, **Due today** and **Due tomorrow**.

### Clash of Clans Player Tracker · `/coc`

- Look up a player without signing in and see Home Village, Builder Base, combat and donation stats.
- Save several player cards and remove them individually. Cards stay in your browser across reloads through `localStorage`.
- Each successful lookup saves the latest player record for that tag in PostgreSQL.

## Roadmap and design previews

The two trackers and the production deployment are live. The homepage also shows two design previews built with sample data.

- **Calendar & Productivity** · Not yet available. The preview shows monthly planning, an annual overview, task completion history and heatmaps, along with habits, goals, milestones and streaks.
- **Player Insights** · Not yet available. The preview shows unit and equipment levels, upgrade progression, trophy and donation history, player snapshots and upgrade timelines.
- **Model Context Protocol (MCP)** · Planned, not yet available. The homepage sketches how an MCP server could give compatible AI assistants access to TrackHub. You would link your account and decide what an assistant can access.

The visual prototypes live on `feature/calendar-view` and `feature/player-insights`. The live homepage shows their screenshots. Account sync for saved players, player snapshot history and scheduled refresh are still planned. On the infrastructure side, automated off-server backups and backup failure notifications are still pending.

## Technology stack

| Area           | Technologies                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------- |
| Backend        | Java 21, Spring Boot 4, Spring MVC, Spring Security, Spring Data JPA, Hibernate, JJWT, Maven |
| Frontend       | React, React Router, Vite, Tailwind CSS, shadcn/ui, Axios                                    |
| Database       | PostgreSQL 17, Flyway SQL migrations                                                         |
| Infrastructure | Docker Compose, multi-stage Docker builds, Nginx                                             |
| Testing        | JUnit Jupiter, Mockito, Spring MockMvc, Testcontainers, Node.js test runner                  |

## Architecture

```mermaid
flowchart LR
    Browser["Browser · React SPA"] -->|"Pages, assets, and /api requests"| Nginx["Nginx · frontend container"]
    Nginx -->|"Proxies /api to Spring Boot"| API["Spring Boot REST API"]
    API --> Auth["Authentication and tasks"]
    API --> Players["Player lookup"]
    Auth -->|"Accounts and owned tasks"| DB[("PostgreSQL")]
    Players -->|"Latest player records"| DB
    Players -->|"HTTPS via RestClient"| Clash["Clash of Clans API"]
    Browser -->|"Bearer token and saved player cards"| Storage["Browser localStorage"]
    API -->|"Flyway migrations, then Hibernate validation"| DB
```

### Engineering decisions

- **REST API and validation.** Spring MVC uses request and response DTOs for endpoints such as task creation and updates. Bean Validation checks inputs such as task titles and completion flags. API errors use structured problem responses with application error codes and, where applicable, field errors.
- **Authentication and task ownership.** Spring Security handles stateless authentication through a filter that uses JJWT to check token signatures and expiry. The app hashes passwords with BCrypt. I scoped repository queries to the signed-in user so ownership is enforced when listing, updating or deleting tasks. A missing task or one owned by another user returns the same `404 TASK_NOT_FOUND` response.
- **Frontend sessions and task updates.** I tie profile requests and protected `401` responses to the session that sent them. A late response from an earlier session cannot restore its profile or sign out a newer login. The frontend cancels obsolete task loads and shows edits immediately. Writes to each task run in order, and a failed edit rolls back only its own change.
- **Clash of Clans API.** The browser URL-encodes the player tag. A dedicated Spring `RestClient` keeps the bearer key in the backend. The backend validates the upstream payload before saving it and returns structured errors for upstream failures, timeouts and invalid responses.
- **Database schema.** Flyway applies versioned SQL migrations before Hibernate validates the schema with `ddl-auto=validate`. V3 creates the Clash tables on a fresh database and checks a compatible Hibernate-generated schema before adopting it in place.
- **Serving the application.** Multi-stage Docker builds package the Spring Boot and React apps. Nginx serves the React routes, caches fingerprinted assets, and forwards `/api` requests to Spring Boot. It limits login, registration and player lookups by IP and returns a structured HTTP `429` when a limit is exceeded.

The Clash client uses a **2-second timeout** for each connection lease, TCP connect and TLS handshake, plus a **5-second read timeout** for inactivity while receiving headers or body bytes. A response that keeps sending data can take longer. Set `CLASH_API_CONNECT_TIMEOUT` or `CLASH_API_RESPONSE_TIMEOUT` in the backend environment to override these defaults with durations such as `750ms` or `5s`. With Compose, pass those variables into the backend service environment.

## Production deployment

I deploy from `main` to a Contabo VPS running Ubuntu 24.04 LTS. Docker Compose runs Nginx, Spring Boot and PostgreSQL. Cloudflare handles public HTTPS and forwards requests through a tunnel to Nginx on the VPS loopback interface. The backend and database have no published host ports. SSH uses public-key authentication with root login, password authentication and keyboard-interactive authentication disabled. The host firewall only permits inbound SSH connections on port 22/TCP.

PostgreSQL backups are scheduled daily with 14-day retention. I restored a backup into a separate database and checked the restored data. I also rebooted the VPS and verified that TrackHub came back without manually starting its containers. In production, I checked that task lists and statistics stayed separate across accounts. Attempts to complete, reprioritize, reschedule or delete another account's task returned `404 TASK_NOT_FOUND`, and the original task stayed unchanged.

The server setup, release process, backup schedule and recovery procedures are documented in the [deployment guide](docs/DEPLOYMENT.md).

## Run locally with Docker Compose

Use Docker Desktop or Docker Engine with the Compose plugin. The images build the Java and Node apps, so you only need those runtimes on the host if you run development commands directly. For player lookups, authorize your backend's public egress IP with your Clash of Clans API key.

1. For a first-time setup, copy the example from the repository root and fill in your local values.

   ```bash
   cp .env.example .env
   ```

2. Build and start the database, backend and frontend.

   ```bash
   docker compose --env-file .env up -d --build
   docker compose --env-file .env ps
   ```

3. Open the homepage and choose a tracker. If the backend is still starting or fails to start, check `docker compose --env-file .env logs backend`. [http://localhost:5173](http://localhost:5173)

Nginx is published on loopback. The backend and database are reachable on the Compose network without published host ports.

Compose defaults to the project name `trackhub` and stores PostgreSQL data in `trackhub_studytrack_data` (volume key `studytrack_data`). To reuse an existing `studytracker_studytrack_data` volume, set `COMPOSE_PROJECT_NAME=studytracker` in `.env` before starting Compose and keep the existing database settings. Keep the volume when rebuilding or recreating containers. Changing the database values in `.env` does not reinitialize an existing volume or rotate its credentials.

### Environment variables

Keep your populated `.env` out of version control. The repository has an [example environment file](.env.example).

| Variable               | Purpose                                                                                                                                      |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `COMPOSE_PROJECT_NAME` | Optional. Defaults to `trackhub`. Use `studytracker` to reuse the legacy volume.                                                             |
| `POSTGRES_DB`          | PostgreSQL database name.                                                                                                                    |
| `POSTGRES_USER`        | PostgreSQL login role used by Spring Boot.                                                                                                   |
| `POSTGRES_PASSWORD`    | Password for the PostgreSQL role.                                                                                                            |
| `JWT_SECRET`           | Random signing key. Use at least 32 bytes as UTF-8. For example, use the result of `openssl rand -base64 32`.                                |
| `JWT_EXPIRATION`       | Token lifetime in milliseconds. Defaults to `3600000` (one hour). Shorter lifetimes can reduce the risk associated with a compromised token. |
| `CLASH_API_KEY`        | Server-side bearer key for the Clash of Clans API.                                                                                           |

## Development and builds

### Backend

Use JDK 21. To run Spring Boot directly, provide a PostgreSQL database reachable from the host and export `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET`, and `CLASH_API_KEY`. For example, a host database named `trackhub` uses JDBC URL `jdbc:postgresql://localhost:5432/trackhub`. Compose maps the database values for container runs. The backend listens on port 8080 by default.

```bash
cd backend
bash ./mvnw spring-boot:run
```

To package the backend, run `bash ./mvnw -DskipTests package` from `backend/`. The JAR is written to `backend/target/`. In PowerShell, use `.\mvnw.cmd` in place of `bash ./mvnw`.

### Frontend

Use Node.js 22.13 or later in the 22.x line, or Node.js 24 or later, with npm. This covers both Vite and ESLint.

```bash
cd frontend
npm ci
npm run dev
```

The standalone Vite server runs the UI. API requests use the relative `/api` path. Use the Compose entry point for end-to-end testing, or provide a local proxy that forwards `/api` to Spring Boot and strips the prefix. Stop the Compose frontend first if you need port 5173 for Vite.

From `frontend/`, run `npm run build` to write the production bundle to `dist/`, or `npm run lint` to run ESLint.

## Testing

The current test suite has **161 passing automated tests**, with **112 backend tests** and **49 frontend tests**. ESLint reported zero errors and zero warnings, and the production build succeeded. Separately, I completed 20 manual browser regression checks. The production verification, including the authorization and recovery checks, is recorded in the [deployment guide](docs/DEPLOYMENT.md#completed-production-checks).

### Backend

Run the suite from the repository root with Docker running.

```bash
cd backend
bash ./mvnw clean verify
```

The tests cover controller responses and validation, invalid credentials, expired and tampered JWTs, task ownership, persistence and the external API integration. Full-context tests start PostgreSQL 17 in Testcontainers, apply Flyway V1–V3 and validate the schema.

The 65 Clash lookup cases use local HTTP stubs and dummy credentials. They cover successful responses, upstream HTTP errors, connection failures, read timeouts, malformed payloads, response validation, credential protection and persistence safety.

### Frontend

From the repository root, run the Node test suite and ESLint.

```bash
cd frontend
node --test
npm run lint
```

The tests use mocked responses to check session expiry, stale responses, task request ordering and rollback, and player lookup errors and rate limiting.

## Project layout

```text
trackhub/
├── backend/
│   ├── src/main/java/com/anwar/   # Authentication, tasks, and Clash integration
│   ├── src/main/resources/       # Application configuration and db/migration/
│   └── src/test/java/com/anwar/   # Controller and integration tests
├── frontend/
│   ├── src/pages/                # Task and player tracker pages
│   ├── src/components/           # Forms, task lists, player cards, and UI
│   ├── src/hooks/                # Authentication, task, and player state
│   ├── src/services/             # Shared Axios client and player lookup
│   └── nginx.conf                # SPA fallback and API routing
├── deploy/                       # Production configuration templates
├── docs/
│   ├── DEPLOYMENT.md             # Production setup and maintenance
│   ├── DEPLOYMENT.de.md          # Production setup and maintenance (German)
│   └── screenshots/              # Task and player tracker screenshots
├── .env.example                  # Local configuration template
└── compose.yaml                  # Frontend, backend, and PostgreSQL services
```

## Current limitations

- Saved player cards stay in the browser. Live lookups depend on the Clash of Clans API and a valid key.
- Production runs on one VPS. Off-server backups are manual, and the first scheduled overnight backup and retention expiry on the VPS are still unverified.
- A comprehensive security, dependency and licensing audit is still pending.
