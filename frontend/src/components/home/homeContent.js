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
  title: "Java & Spring Boot",
  location: "Vienna, Austria",
  github: "https://github.com/ic23b050",
};

export const metrics = [
  { value: 112, label: "Passing backend tests" },
  { value: 21, label: "Passing frontend tests" },
  { value: 2, label: "Live trackers" },
  { value: 3, label: "Flyway migrations" },
];

export const engineering = [
  {
    title: "Sign-in & sessions",
    icon: KeyRound,
    description:
      "Spring Security handles JWT authentication, and BCrypt hashes passwords. Late responses from earlier sessions can’t overwrite the current session.",
  },
  {
    title: "Task ownership",
    icon: ShieldCheck,
    description:
      "The API queries tasks by account, and I checked those boundaries in production. The UI applies edits right away and rolls back a failed change.",
  },
  {
    title: "Clash of Clans API",
    icon: Network,
    description:
      "The API key stays on the server. Spring RestClient uses timeouts, and the backend checks player data before saving it and returns structured errors.",
  },
  {
    title: "Database & migrations",
    icon: Database,
    description:
      "PostgreSQL stores accounts, tasks and the latest player records. Flyway applies migrations, and Hibernate checks the schema at startup.",
  },
  {
    title: "Tests & release checks",
    icon: FlaskConical,
    description:
      "133 automated tests passed, along with 20 manual browser checks. The production build succeeded, and ESLint reported zero findings.",
  },
  {
    title: "Running in production",
    icon: Layers3,
    description:
      "Docker Compose runs on an Ubuntu VPS behind Cloudflare Tunnel and HTTPS. Nginx is published on loopback. The API and database have no host ports.",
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
    role: "Browser app",
    icon: Code2,
    detail:
      "React displays both trackers, sends API requests to the same site and saves player cards in this browser.",
  },
  nginx: {
    title: "Nginx",
    role: "Reverse proxy",
    icon: Waypoints,
    detail:
      "Nginx serves the React app and forwards /api requests to Spring Boot. In production, it uses the visitor IP restored from Cloudflare for rate limits.",
  },
  spring: {
    title: "Spring Boot",
    role: "REST API",
    icon: Braces,
    detail:
      "Spring Boot handles sign-in and only queries tasks for the current account. It also fetches player stats and saves the latest records.",
  },
  postgres: {
    title: "PostgreSQL",
    role: "Database",
    icon: Database,
    detail:
      "PostgreSQL stores accounts, tasks and the latest player data for each tag. Flyway applies migrations before Hibernate checks the schema.",
  },
  clash: {
    title: "Clash of Clans",
    role: "External API",
    icon: Server,
    detail:
      "Spring Boot fetches player stats over HTTPS with configurable timeouts. The API key stays on the server, and the app checks responses before saving them.",
  },
};

export const roadmap = [
  {
    status: "Completed",
    items: [
      "Both trackers in light and dark themes",
      "Sign-in and cross-account task checks",
      "Public deployment with HTTPS",
      "Key-only SSH and an SSH-only inbound firewall",
      "Per-IP rate limiting in production",
      "112 backend and 21 frontend tests",
      "Daily PostgreSQL backup schedule with 14-day retention",
      "Database restore and automatic recovery after reboot",
    ],
  },
  {
    status: "Next on the server",
    items: ["Verify the first overnight backup", "Verify retention as backups age", "Automate off-server copies and backup alerts"],
  },
  {
    status: "Planned",
    items: [
      "Task editing",
      "Recurring tasks",
      "Calendar, productivity history, habits and goals",
      "Player progression and historical snapshots",
      "Sync saved player cards across devices",
      "Scheduled refresh",
      "Model Context Protocol integration",
    ],
  },
];
