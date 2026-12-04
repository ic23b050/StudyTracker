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
  github: "https://github.com/ic23b050",
};

export const metrics = [
  { id: "backendTests", value: 112 },
  { id: "frontendTests", value: 49 },
  { id: "trackers", value: 2 },
  { id: "migrations", value: 3 },
];

export const engineering = [
  { id: "sessions", icon: KeyRound },
  { id: "tasks", icon: ShieldCheck },
  { id: "clash", title: "Clash of Clans API", icon: Network },
  { id: "database", icon: Database },
  { id: "tests", icon: FlaskConical },
  { id: "production", icon: Layers3 },
];

export const stack = [
  {
    id: "frontend",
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
    id: "backend",
    technologies: [
      "Java 21",
      "Spring Boot 4",
      "Spring Security",
      "Spring Data JPA",
      "JJWT",
    ],
  },
  { id: "data", technologies: ["PostgreSQL 17", "Flyway", "Hibernate"] },
  {
    id: "delivery",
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
  react: { title: "React", icon: Code2 },
  nginx: { title: "Nginx", icon: Waypoints },
  spring: { title: "Spring Boot", icon: Braces },
  postgres: { title: "PostgreSQL", icon: Database },
  clash: { title: "Clash of Clans", icon: Server },
};

export const roadmap = [
  {
    id: "completed",
    items: ["themes", "languages", "authorization", "deployment", "ssh", "rateLimiting", "tests", "backups", "recovery"],
  },
  {
    id: "server",
    items: ["overnightBackup", "retention", "offsite"],
  },
  {
    id: "planned",
    items: ["editing", "recurring", "calendar", "progression", "sync", "refresh", "mcp"],
  },
];
