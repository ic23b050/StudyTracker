import {
  Braces,
  Code2,
  Database,
  FlaskConical,
  KeyRound,
  Layers3,
  Network,
  Server,
  ShieldCheck,
  Waypoints,
} from "lucide-react";

export const repositoryUrl = "https://github.com/ic23b050/trackhub";

export const developer = {
  name: "Muhammad Mudassar Anwar",
  title: "Java & Full-Stack Developer",
  location: "Vienna, Austria",
  github: "https://github.com/ic23b050",
};

export const metrics = [
  { value: 112, label: "Passing backend tests" },
  { value: 21, label: "Passing frontend tests" },
  { value: 2, label: "Working tracker modules" },
  { value: 3, label: "Flyway migrations" },
];

export const engineering = [
  {
    title: "Sessions & credentials",
    icon: KeyRound,
    description:
      "Spring Security validates JWTs and passwords are hashed with BCrypt. The frontend ignores stale profile and expiry responses from earlier sessions.",
  },
  {
    title: "Task ownership",
    icon: ShieldCheck,
    description:
      "Tasks are scoped to the signed-in account. The frontend cancels obsolete loads, orders changes per task, and rolls back only the failed change.",
  },
  {
    title: "Resilient API integration",
    icon: Network,
    description:
      "Spring RestClient uses a server-side API key, configurable timeouts, structured error handling, and response validation before persistence.",
  },
  {
    title: "Persistence & schema",
    icon: Database,
    description:
      "PostgreSQL stores accounts, tasks, and the latest player record per tag. Flyway manages the schema, and Hibernate validates it at startup.",
  },
  {
    title: "Automated verification",
    icon: FlaskConical,
    description:
      "133 automated tests and all 20 final browser regression checks passed. Production builds succeeded, and ESLint reported zero errors and warnings.",
  },
  {
    title: "Containerized delivery",
    icon: Layers3,
    description:
      "Docker Compose brings up the local stack. Nginx serves the SPA and proxies its API requests.",
  },
];

export const stack = [
  {
    title: "Frontend",
    technologies: [
      "React",
      "Vite",
      "React Router",
      "Tailwind CSS",
      "shadcn/ui",
      "Axios",
    ],
  },
  {
    title: "Backend",
    technologies: [
      "Java 21",
      "Spring Boot 4",
      "Spring Security",
      "Spring Data JPA",
      "JJWT",
    ],
  },
  { title: "Data", technologies: ["PostgreSQL 17", "Flyway", "Hibernate"] },
  {
    title: "Delivery & testing",
    technologies: [
      "Docker Compose",
      "Nginx",
      "Maven",
      "JUnit",
      "Mockito",
      "Testcontainers",
    ],
  },
];

export const architecture = {
  react: {
    title: "React",
    role: "Browser SPA",
    icon: Code2,
    detail:
      "The browser renders both trackers, sends same-origin API requests, and keeps saved player cards in localStorage.",
  },
  nginx: {
    title: "Nginx",
    role: "Reverse proxy",
    icon: Waypoints,
    detail:
      "Nginx serves the built React app and passes requests under /api to Spring Boot.",
  },
  spring: {
    title: "Spring Boot",
    role: "REST API",
    icon: Braces,
    detail:
      "Spring Boot handles authentication and account-scoped tasks. It also calls the external Clash API and persists the latest player records.",
  },
  postgres: {
    title: "PostgreSQL",
    role: "Database",
    icon: Database,
    detail:
      "The database stores users, their tasks, and the latest player data per tag. Flyway handles migrations, and Hibernate checks the schema at startup.",
  },
  clash: {
    title: "Clash of Clans",
    role: "External API",
    icon: Server,
    detail:
      "Spring RestClient calls the Clash of Clans API over HTTPS with configurable timeouts and structured error handling. The API key stays on the server, and responses are validated before persistence.",
  },
};

export const roadmap = [
  {
    status: "Completed",
    items: [
      "Core tracker functionality",
      "Account authentication",
      "Database migrations",
      "Automated backend testing",
      "Automated frontend testing",
      "Light and dark themes",
      "API resilience",
      "Request rate limiting",
    ],
  },
  {
    status: "In progress",
    items: ["Production readiness", "Public deployment", "HTTPS"],
  },
  {
    status: "Planned",
    items: [
      "Task editing",
      "Recurring tasks",
      "Calendar and productivity planning",
      "Player statistics history",
      "Account-synced player cards",
      "Scheduled refresh",
      "Model Context Protocol integration",
    ],
  },
];
