# TrackHub — Agent Instructions

## Project Overview

TrackHub is a portfolio full-stack application with two independent modules:

- Task Tracker
- Clash of Clans Tracker

The project also includes a public portfolio homepage.

## Technology Stack

- Backend: Java 21, Spring Boot 4, Maven
- Security: Spring Security, JWT, BCrypt
- Persistence: PostgreSQL 17, Spring Data JPA, Hibernate, Flyway
- Frontend: React, Vite, Tailwind CSS, shadcn/ui, Axios, React Router
- Infrastructure: Docker Compose, Nginx
- Testing: JUnit, Mockito, MockMvc, Testcontainers, Node.js test runner

## Development Rules

- Inspect the actual code before making assumptions.
- Keep changes focused on the requested task.
- Follow existing architecture, conventions and styling.
- Prefer simple, maintainable solutions over unnecessary abstractions.
- Avoid unrelated refactoring.
- Do not introduce dependencies unless justified.
- Preserve existing functionality.
- Explain important architectural decisions and trade-offs.
- Do not suppress lint rules to hide problems.

## Security Rules

- Never expose, print or commit secrets, credentials, JWTs or API keys.
- Never commit `.env` files.
- Preserve authentication, authorization and task ownership enforcement.
- Never bypass security controls to make tests pass.
- Keep the Clash of Clans API key server-side.
- Preserve existing rate limiting and safe error responses.
- Treat authentication and database changes as security-sensitive.

## Database Rules

- Flyway manages the database schema.
- Hibernate uses schema validation.
- Never modify previously applied migrations.
- Never delete existing data or Docker volumes.
- Do not run destructive database operations.
- Request explicit approval before modifying a persistent database.
- Use isolated test databases for integration tests.

## Git Rules

- `development` is the active development branch.
- `main` is reserved for production releases.
- Do not commit, push, merge, rebase or reset without explicit instructions.
- Never force-push or rewrite repository history.
- Preserve unrelated working tree changes.
- Do not stage unrelated or untracked files automatically.

## Docker Rules

- Preserve the existing PostgreSQL volume.
- Do not run `docker compose down -v`.
- Do not rebuild or recreate unrelated services.
- Do not modify local environment configuration without approval.

## Frontend Rules

- Preserve responsive layouts and dark/light themes.
- Reuse existing components and design conventions.
- Provide accessible controls and clear error messages.
- Respect reduced-motion preferences.
- Do not expose raw backend errors or sensitive response details.

## Testing Rules

- Run relevant tests after implementing changes.
- Mock external API requests during automated testing.
- Do not consume the live Clash of Clans API unnecessarily.
- Do not create real user accounts for automated tests.
- Report actual test results, including failures and untested scenarios.
- Remove temporary test artifacts.
- Never claim verification that was not performed.

## Visual Prototype Rules

When explicitly assigned a visual mockup task:

- Use hardcoded sample data.
- Prioritize visual quality and responsive design.
- Do not implement backend functionality.
- Do not introduce database migrations or API endpoints.
- Interactive-looking controls may be decorative.
- Clearly distinguish planned features from implemented functionality.

## Workflow

1. Inspect relevant files.
2. Identify the smallest appropriate solution.
3. Implement only authorized changes.
4. Verify the changes.
5. Summarize modified files, test results, limitations and remaining risks.

The developer handles Git commits, pushes, Docker deployment and manual verification unless explicitly delegated.

## shadcn/ui and Registry Components

- Components under `frontend/src/components/ui/` are locally maintained and customized.
- Do not overwrite existing UI components without explicit approval.
- Preview registry installations and updates before applying them.
- Preserve existing ESLint compatibility.
- Shared button and toggle variants are located in `button-variants.js` and `toggle-variants.js`.
- Shared toast management is located in `toast-manager.js`.
- The combobox anchor hook is located in `use-combobox-anchor.js`.
- Inspect and adapt imports when installing new registry components.
- Preserve context identities, singleton instances, styling and accessibility.
- Run ESLint, automated tests and the production build after component updates.
