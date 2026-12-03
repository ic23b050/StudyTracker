# TrackHub

TrackHub is a React and Spring Boot application for managing account-scoped tasks and looking up Clash of Clans players through a server-side API integration. Both modules support light and dark themes. Public deployment is pending.

[GitHub repository](https://github.com/ic23b050/trackhub)

## Screenshots

### Task Tracker in dark mode

![TrackHub Task Tracker dashboard with a 30% completion rate, a progress bar, and task priority and due-date indicators](docs/screenshots/task-tracker.png)

### Clash of Clans tracker in light mode

![TrackHub Clash of Clans tracker showing two player cards with Home Village, Builder Base, combat, and donation statistics](docs/screenshots/coc-tracker.png)

## Features

### Public homepage · `/`

- The responsive homepage has sticky navigation and keyboard-accessible screenshot lightboxes. Each lightbox opens the full image in place, supports zoom, and restores focus and scroll position when closed.
- A saved session can open the homepage without a profile request. Profile loading is deferred until the user opens a tracker, and sign-out is available on the homepage.

### Task Tracker · `/tasks`

- Register and sign in to manage your own tasks in PostgreSQL. Create or delete tasks, and use **Complete** or **Undo** to toggle completion.
- See total, open, and completed task counts alongside a completion percentage and progress bar.
- Set low, medium, or high priority and an optional due date. Due dates use local calendar days and show **Overdue**, **Due today**, **Due tomorrow**, a day countdown, or **No due date set**.
- The frontend cancels obsolete task loads, sends changes to each task in order, and rolls back only the failed optimistic change.

### Clash of Clans Player Tracker · `/coc`

- Look up players by tag without signing in and view Home Village, Builder Base, combat, and donation statistics.
- Keep multiple player cards across reloads and remove them individually. The saved card list lives in browser `localStorage`.
- PostgreSQL stores the latest player record per tag from successful lookups.

## Design previews and planned integration

The homepage labels both showcases **Design preview · Sample data**.

- **Calendar & Productivity** previews monthly task planning, an annual productivity overview, completion history and activity heatmaps, and tracking for habits, goals, milestones, and streaks.
- **Player Insights** previews individual troop, hero, spell, pet, and equipment levels, along with upgrade progression, trophy and donation history, player snapshots, and upgrade timelines.
- **Model Context Protocol (MCP)** is a planned integration. The homepage illustrates how compatible AI assistants could access shared TrackHub services through an MCP server with secure account linking, scoped permissions, and user-controlled access.

The isolated branches `feature/calendar-view` and `feature/player-insights` contain the visual prototypes. The homepage on `development` presents their designs as screenshots.

## Technology stack

| Area           | Technologies                                                                                 |
| -------------- | -------------------------------------------------------------------------------------------- |
| Backend        | Java 21, Spring Boot 4, Spring MVC, Spring Security, Spring Data JPA, Hibernate, JJWT, Maven |
| Frontend       | React, React Router, Vite, Tailwind CSS, shadcn/ui, Axios                                    |
| Database       | PostgreSQL 17, Flyway SQL migrations                                                         |
| Infrastructure | Docker Compose, multi-stage Docker builds, Nginx                                             |
| Testing        | JUnit Jupiter, Mockito, Spring MockMvc, Testcontainers                                       |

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

### Engineering highlights

- Spring Security uses **stateless JWT authentication** and BCrypt password hashing. The backend checks token signatures and expiry. The frontend ties profile requests and protected `401` responses to the session that sent them, so a late response from an earlier session cannot restore an old profile or sign out a newer session.
- **Task ownership** is enforced in repository queries. The task endpoints derive the owner from the authenticated identity and use it to scope listing and mutations. Missing and non-owned tasks return `404`.
- A dedicated **Spring `RestClient`** sends the Clash API key from the backend. The frontend URL-encodes player tags, and the backend maps the provider response to a PostgreSQL player record keyed by tag.
- Clash player lookup uses a **2-second connect timeout** for each connection lease, TCP connect, and TLS handshake, and a **5-second response read timeout** for inactivity while reading headers or body bytes. Set `CLASH_API_CONNECT_TIMEOUT` or `CLASH_API_RESPONSE_TIMEOUT` in the backend process environment to override the defaults with a duration such as `750ms` or `5s`. For Compose overrides, pass these variables into the backend service environment. A response that keeps sending data can take longer than the read timeout.
- **Flyway** applies versioned SQL migrations before Hibernate checks the schema with `ddl-auto=validate`. V3 creates the Clash tables on a fresh database and verifies a compatible Hibernate-generated schema before adopting it in place.

## Run locally with Docker Compose

Use Docker Desktop or Docker Engine with Docker Compose v2. For live player lookups, use a Clash of Clans API key that authorizes the backend's outgoing public IP address. The images build the Java and Node applications, so host installations of Java and Node are only needed for development commands.

1. If you are setting up for the first time, copy the example from the repository root. Fill in the values in your local `.env`.

   ```bash
   cp .env.example .env
   ```

2. Build and start the database, backend, and frontend.

   ```bash
   docker compose --env-file .env up -d --build
   docker compose --env-file .env ps
   ```

3. Open the public homepage at [http://localhost:5173](http://localhost:5173). Select **Task Tracker** (`/tasks`) to register and manage tasks, or **Clash of Clans** (`/coc`) to look up players without signing in. If the backend is still starting, check its logs with `docker compose --env-file .env logs backend`.

Compose uses `COMPOSE_PROJECT_NAME` when set and defaults to `trackhub`. The PostgreSQL volume key is `studytrack_data`, so a fresh installation uses the Docker volume `trackhub_studytrack_data`. To reuse the existing `studytracker_studytrack_data` volume, set `COMPOSE_PROJECT_NAME=studytracker` in `.env` before running Compose and keep the existing database settings.

Compose publishes the frontend on loopback and keeps the backend and database on the internal network. Nginx serves the SPA and proxies `/api` to Spring Boot.

### Environment variables

The [`.env.example`](.env.example) template lists the variables Compose reads from your local `.env`. Keep the populated file outside version control.

| Variable               | Purpose                                                                                                                                                                             |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `COMPOSE_PROJECT_NAME` | Optional Compose project name. Defaults to `trackhub`. Set to `studytracker` for an installation using the legacy volume.                                                           |
| `POSTGRES_DB`          | PostgreSQL database name.                                                                                                                                                           |
| `POSTGRES_USER`        | PostgreSQL login role used by Spring Boot.                                                                                                                                          |
| `POSTGRES_PASSWORD`    | Password for the PostgreSQL role.                                                                                                                                                   |
| `JWT_SECRET`           | Random signing key. Use a value that is at least 32 bytes when encoded as UTF-8. For example, generate 32 random bytes with `openssl rand -base64 32` and use the resulting string. |
| `JWT_EXPIRATION`       | Access-token lifetime in milliseconds. Defaults to `3600000` (one hour).                                                                                                            |
| `CLASH_API_KEY`        | Server-side bearer key for the Clash of Clans API.                                                                                                                                  |

## Development and builds

### Backend

Use JDK 21. To run Spring Boot directly, provide a PostgreSQL database reachable from the host and export `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET`, and `CLASH_API_KEY`. For example, a host database named `studytrack` uses JDBC URL `jdbc:postgresql://localhost:5432/studytrack`. Compose maps the database values for container runs. The backend listens on port 8080 by default.

```bash
cd backend
bash ./mvnw spring-boot:run
```

To package the backend, run `bash ./mvnw -DskipTests package` from `backend/`. The JAR is written to `backend/target/`. In PowerShell, use `.\mvnw.cmd` in place of `bash ./mvnw`.

### Frontend

Use Node.js 22.12 or later and npm.

```bash
cd frontend
npm ci
npm run dev
```

The standalone Vite server runs the UI. API requests use the relative `/api` path. Use the Compose entry point for end-to-end testing, or provide a local proxy that forwards `/api` to Spring Boot and strips the prefix. Stop the Compose frontend first if you need port 5173 for Vite.

From `frontend/`, run `npm run build` to write the production bundle to `dist/`, or `npm run lint` to run ESLint.

## Testing

**133 automated tests passed** across the backend and frontend. Production builds succeeded, ESLint reported zero errors and zero warnings, and all 20 final manual browser regression checks passed.

### Backend — 112 passing tests

With Docker running, execute the automated backend suite from the repository root.

```bash
cd backend
bash ./mvnw clean verify
```

The backend suite covers controller responses and validation, invalid credentials, expired and tampered JWTs, task ownership, PostgreSQL persistence, and external API integration.

Full-context tests start PostgreSQL 17 through Testcontainers, apply Flyway V1–V3, and validate the resulting schema.

The 61 Clash lookup test cases cover successful responses, upstream HTTP errors, connection failures, response timeouts, malformed payloads, response validation, credential protection, and persistence safety. These tests use local HTTP stubs and dummy credentials without requiring a real Clash API key.

### Frontend — 21 passing tests

From the repository root:

```bash
cd frontend
node --test
npm run lint
```

The frontend tests use mocked responses to verify session expiry and stale-response protection, task request ordering and rollback, and player lookup error handling and rate limiting.

The carousel and mobile breakpoint hook subscribe to external state and clean up their event listeners. React component files keep shared helpers separate so their exports are compatible with Fast Refresh and ESLint.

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
├── docs/screenshots/             # Task and player tracker screenshots
├── .env.example                  # Local configuration template
└── compose.yaml                  # Frontend, backend, and PostgreSQL services
```

## Current limitations

- Saved player cards are browser-local. Account synchronization, player snapshot history, and scheduled refresh are pending.
- Live player lookup depends on the external Clash of Clans API and a valid key.
- Nginx enforces per-IP request rate limits for login, registration, and player lookup endpoints, with structured HTTP 429 responses.
- The Compose configuration is a local HTTP setup. Public hosting requires HTTPS and verification of client IP handling in the production environment.
- The Clash API response timeout measures read inactivity rather than total request duration.
