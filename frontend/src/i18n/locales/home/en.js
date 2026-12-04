export default {
  hero: {
    tasks: "Manage tasks.",
    players: "Find players.",
    description: "TrackHub is my full-stack project for tracking task progress and looking up Clash of Clans stats by player tag.",
    openTasks: "Open Task Tracker",
    findPlayer: "Look up a player",
  },
  showcase: {
    title: "Explore the trackers",
    tasks: {
      title: "Task Tracker",
      alt: "Dark Task Tracker dashboard showing the completion percentage, task priorities, and due-date labels",
      description: "Set priorities and due dates, then see your progress as you check off tasks. You can reopen a task when plans change.",
      storage: "Your tasks are saved in PostgreSQL and tied to your account.",
    },
    clash: {
      title: "Clash of Clans Player Tracker",
      action: "Open Player Tracker",
      alt: "Light Clash of Clans tracker showing two player cards and their village, combat, and donation statistics",
      description: "Look up Home Village, Builder Base, combat and donation stats by player tag. You can save several cards without signing in.",
      storage: "Saved cards stay in this browser. PostgreSQL keeps the latest successful lookup for each tag.",
    },
  },
  planned: {
    title: "Planned features.",
    description: "Here's what I'd like to add to TrackHub next. These features are not available yet. The design previews show how they could work using sample data.",
    availability: "Planned · Not yet available",
    previewLabel: "Design preview · Sample data",
    calendar: {
      title: "Calendar & Productivity",
      description: "A calendar concept for planning tasks and looking back at what you’ve finished.",
      capabilities: {
        planning: "Monthly task planning and an annual productivity overview",
        activity: "Completion history and activity heatmaps",
        goals: "Habits, goals, milestones and streaks",
      },
      previews: {
        monthly: {
          title: "Monthly calendar",
          alt: "Monthly calendar with scheduled tasks, a selected day, and a task agenda",
        },
        annual: {
          title: "Annual productivity",
          alt: "Annual productivity dashboard with a habit heatmap, goals, and progress summaries",
        },
      },
    },
    players: {
      title: "Player Insights",
      description: "A preview of how player snapshots could show progress over time.",
      capabilities: {
        levels: "Individual troop, hero, spell, pet and equipment levels",
        upgrades: "Upgrade progression and timelines across historical player snapshots",
        history: "Trophy and donation history",
      },
      previews: {
        upgrades: {
          title: "Upgrade progression",
          alt: "Player progression dashboard with individual unit levels and upgrade summaries",
        },
        history: {
          title: "Player history",
          alt: "Player history dashboard with trophy and donation charts and snapshot activity",
        },
      },
    },
  },
  mcp: {
    title: "TrackHub for AI assistants",
    description: "I'd like to make TrackHub available to compatible AI assistants through MCP. You'd choose what an assistant can access.",
    diagram: {
      caption: "How an assistant could connect",
      description: "The web app uses the REST API today. With the planned MCP server, compatible AI assistants could use the same TrackHub logic for tasks and player data, within the permissions you grant.",
      existing: "Existing",
      planned: "Planned",
      webApp: "Web application",
      restDetail: "Session & task ownership",
      assistants: "External AI assistants",
      server: "MCP server",
      serverDetail: "Linked account & scopes",
      services: "Shared TrackHub services",
      tasks: "Task management",
      players: "Player data",
    },
    examples: "What you could ask",
    prompts: {
      planTasks: "Organize my tasks for next week and prioritize my overdue work.",
      summarizeProductivity: "Summarize my productivity this month and show my longest streak.",
      findUpgrades: "Which of my troops and heroes still need upgrades?",
    },
    accessTitle: "Access you control",
    accessDescription: "The plan is to let you link your account, choose permissions and revoke access later.",
  },
  engineering: {
    metricsLabel: "TrackHub engineering metrics",
    metrics: {
      backendTests: "Passing backend tests",
      frontendTests: "Passing frontend tests",
      trackers: "Live trackers",
      migrations: "Flyway migrations",
    },
    title: "Under the hood",
    highlights: {
      sessions: {
        title: "Sign-in & sessions",
        description: "Spring Security handles JWT authentication, and BCrypt hashes passwords. Late responses from earlier sessions can’t overwrite the current session.",
      },
      tasks: {
        title: "Task ownership",
        description: "The API queries tasks by account, and I checked those boundaries in production. The UI applies edits right away and rolls back a failed change.",
      },
      clash: {
        description: "The API key stays on the server. Spring RestClient uses timeouts, and the backend checks player data before saving it and returns structured errors.",
      },
      database: {
        title: "Database & migrations",
        description: "PostgreSQL stores accounts, tasks and the latest player records. Flyway applies migrations, and Hibernate checks the schema at startup.",
      },
      tests: {
        title: "Tests & release checks",
        description: "161 automated tests passed. I also completed 20 manual browser checks in an earlier round. The production build succeeded, and ESLint reported zero findings.",
      },
      production: {
        title: "Running in production",
        description: "Docker Compose runs on an Ubuntu VPS behind Cloudflare Tunnel and HTTPS. Nginx is published on loopback. The API and database have no host ports.",
      },
    },
    stack: {
      title: "Technology stack",
      categories: {
        frontend: "Frontend",
        backend: "Backend",
        data: "Data",
        delivery: "Delivery & testing",
      },
      mavenCredit: "Apache Maven and its logo are trademarks of the {foundationLink}.",
      iconCredits: "Icon credits",
    },
  },
  architecture: {
    title: "Follow a request",
    description: "Pick a component to see what it does along the way.",
    groupLabel: "Application components from browser to backend services",
    overview: "React sends API requests through Nginx to Spring Boot. Spring Boot connects to PostgreSQL over JDBC and calls the external Clash of Clans API over HTTPS.",
    announcement: "{title}, {role}. {detail}",
    nodes: {
      react: {
        role: "Browser app",
        detail: "React displays both trackers, sends API requests to the same site and saves player cards in this browser.",
      },
      nginx: {
        role: "Reverse proxy",
        detail: "Nginx serves the React app and forwards /api requests to Spring Boot. In production, it uses the visitor IP restored from Cloudflare for rate limits.",
      },
      spring: {
        role: "REST API",
        detail: "Spring Boot handles sign-in and only queries tasks for the current account. It also fetches player stats and saves the latest records.",
      },
      postgres: {
        role: "Database",
        detail: "PostgreSQL stores accounts, tasks and the latest player data for each tag. Flyway applies migrations before Hibernate checks the schema.",
      },
      clash: {
        role: "External API",
        detail: "Spring Boot fetches player stats over HTTPS with configurable timeouts. The API key stays on the server, and the app checks responses before saving them.",
      },
    },
  },
  roadmap: {
    title: "What’s live and what’s next",
    completed: {
      status: "Completed",
      items: {
        themes: "Both trackers in light and dark themes",
        languages: "English and Austrian German support",
        authorization: "Sign-in and cross-account task checks",
        deployment: "Public deployment with HTTPS",
        ssh: "Key-only SSH and an SSH-only inbound firewall",
        rateLimiting: "Per-IP rate limiting in production",
        tests: "112 backend and 49 frontend tests",
        backups: "Daily PostgreSQL backup schedule with 14-day retention",
        recovery: "Database restore and automatic recovery after reboot",
      },
    },
    server: {
      status: "Next on the server",
      items: {
        overnightBackup: "Verify the first overnight backup",
        retention: "Verify retention as backups age",
        offsite: "Automate off-server copies and backup alerts",
      },
    },
    planned: {
      status: "Planned",
      items: {
        editing: "Task editing",
        recurring: "Recurring tasks",
        calendar: "Calendar, productivity history, habits and goals",
        progression: "Player progression and historical snapshots",
        sync: "Sync saved player cards across devices",
        refresh: "Scheduled refresh",
        mcp: "Model Context Protocol integration",
      },
    },
  },
  developer: {
    title: "About the developer",
    location: "Vienna, Austria",
    portraitAlt: "Portrait of {name}",
    background: "I'm a software developer based in Vienna, and I studied Information and Communication Systems for five semesters at FH Technikum Wien. My main focus is Java and Spring Boot, with a particular interest in backend development, application security and software architecture.",
    project: "I built TrackHub to put my knowledge into practice and gain hands-on experience across the entire development process, from designing the API and database to building the frontend, testing and deploying the application.",
    career: "I'm currently looking for my first professional opportunity in software development, where I can contribute, learn from experienced developers and continue improving my skills.",
    github: "GitHub profile",
  },
  footer: {
    navigation: "Footer navigation",
    github: "GitHub repository",
    attribution: "Built by {developerLink} in {location}.",
    affiliation: "The Clash of Clans tracker is an independent project with no affiliation with Supercell.",
  },
  screenshot: {
    open: "Enlarge {title} screenshot",
    dialog: "{title} screenshot",
    zoomIn: "Zoom in",
    zoomOut: "Fit image",
    close: "Close screenshot",
    pan: "Zoomed screenshot. Scroll to inspect.",
  },
};
