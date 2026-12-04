export default {
  hero: {
    tasks: "Tasks verwalten.",
    players: "Spieler finden.",
    description:
      "TrackHub ist mein persönliches Full-Stack-Projekt. Damit kannst du deine Tasks verwalten und Clash of Clans-Spieler anhand ihres Tags suchen und ihre Statistiken abrufen.",
    openTasks: "Task Tracker öffnen",
    findPlayer: "Spieler suchen",
  },
  showcase: {
    title: "Die beiden Tracker",
    tasks: {
      title: "Task Tracker",
      alt: "Dashboard des Task Trackers im dunklen Design mit Fortschritt in Prozent, Prioritäten und Fälligkeitsanzeigen",
      description:
        "Lege Prioritäten und Fälligkeitstermine fest und behalte deinen Fortschritt im Blick. Wenn sich deine Pläne ändern, kannst du erledigte Tasks wieder öffnen.",
      storage:
        "Deine Tasks werden in PostgreSQL gespeichert und sind deinem Konto zugeordnet.",
    },
    clash: {
      title: "Clash of Clans Tracker",
      action: "Clash of Clans Tracker öffnen",
      alt: "Clash of Clans Tracker im hellen Design mit zwei Spielerkarten und Statistiken zu Dörfern, Kämpfen und Spenden",
      description:
        "Rufe anhand eines Spieler-Tags Statistiken zum Heimatdorf, zur Bauarbeiterbasis, zu Kämpfen und zu Spenden ab. Du kannst mehrere Spielerkarten speichern, auch ohne Anmeldung.",
      storage:
        "Gespeicherte Karten bleiben in diesem Browser. PostgreSQL speichert für jeden Spieler-Tag den letzten erfolgreich abgerufenen Datensatz.",
    },
  },
  planned: {
    title: "Geplante Funktionen.",
    description:
      "Das möchte ich als Nächstes zu TrackHub hinzufügen. Die Funktionen sind noch nicht verfügbar. Die Designvorschauen zeigen anhand von Beispieldaten, wie sie funktionieren könnten.",
    availability: "Geplant · Noch nicht verfügbar",
    previewLabel: "Designvorschau · Beispieldaten",
    calendar: {
      title: "Kalender & Produktivität",
      description:
        "Ein Kalenderkonzept zur Planung deiner Tasks und zur Übersicht über deinen bisherigen Fortschritt.",
      capabilities: {
        planning:
          "Monatsplanung für Tasks und eine Jahresübersicht zur Produktivität",
        activity: "Verlauf erledigter Tasks und Aktivitäts-Heatmaps",
        goals: "Gewohnheiten, Ziele, Meilensteine und Serien",
      },
      previews: {
        monthly: {
          title: "Monatskalender",
          alt: "Monatskalender mit geplanten Tasks, einem ausgewählten Tag und einer Tagesübersicht",
        },
        annual: {
          title: "Jahresübersicht zur Produktivität",
          alt: "Dashboard zur Produktivität im Jahresverlauf mit einer Heatmap für Gewohnheiten, Zielen und Fortschrittsübersichten",
        },
      },
    },
    players: {
      title: "Spielerübersicht",
      description:
        "Die Vorschau zeigt, wie Spieler-Snapshots den Fortschritt im Zeitverlauf sichtbar machen könnten.",
      capabilities: {
        levels:
          "Einzelne Stufen für Truppen, Helden, Zauber, Begleiter und Ausrüstung",
        upgrades:
          "Upgrade-Fortschritt und Zeitlinien auf Basis früherer Spieler-Snapshots",
        history: "Trophäen- und Spendenverlauf",
      },
      previews: {
        upgrades: {
          title: "Upgrade-Fortschritt",
          alt: "Dashboard zum Spielerfortschritt mit Stufen einzelner Einheiten und Upgrade-Übersichten",
        },
        history: {
          title: "Spielerverlauf",
          alt: "Dashboard zum Spielerverlauf mit Diagrammen zu Trophäen und Spenden sowie einer Übersicht der Spieler-Snapshots",
        },
      },
    },
  },
  mcp: {
    title: "TrackHub für KI-Assistenten",
    description:
      "Ich möchte TrackHub über MCP für kompatible KI-Assistenten zugänglich machen. Du würdest selbst festlegen, worauf ein Assistent zugreifen darf.",
    diagram: {
      caption: "So könnte sich ein Assistent verbinden",
      description:
        "Die Web-App nutzt bereits die REST-API. Mit dem geplanten MCP-Server könnten kompatible KI-Assistenten dieselbe TrackHub-Logik für Tasks und Spielerdaten nutzen, soweit du ihnen Zugriff gewährst.",
      existing: "Verfügbar",
      planned: "Geplant",
      webApp: "Web-App",
      restDetail: "Sitzung & Zugriff auf eigene Tasks",
      assistants: "Externe KI-Assistenten",
      server: "MCP-Server",
      serverDetail: "Verknüpftes Konto & Berechtigungen",
      services: "Gemeinsame TrackHub-Dienste",
      tasks: "Tasks verwalten",
      players: "Spielerdaten",
    },
    examples: "Was du fragen könntest",
    prompts: {
      planTasks:
        "Plane meine Tasks für nächste Woche und setz die überfälligen an die erste Stelle.",
      summarizeProductivity:
        "Fass meine Produktivität in diesem Monat zusammen und zeig mir meine längste Serie.",
      findUpgrades: "Welche meiner Truppen und Helden brauchen noch Upgrades?",
    },
    accessTitle: "Du entscheidest über den Zugriff",
    accessDescription:
      "Geplant ist, dass du dein Konto verknüpfen, Berechtigungen festlegen und den Zugriff später widerrufen kannst.",
  },
  engineering: {
    metricsLabel: "Technische Kennzahlen zu TrackHub",
    metrics: {
      backendTests: "Bestandene Backend-Tests",
      frontendTests: "Bestandene Frontend-Tests",
      trackers: "Verfügbare Tracker",
      migrations: "Flyway-Migrationen",
    },
    title: "Technik im Detail",
    highlights: {
      sessions: {
        title: "Anmeldung & Sitzungen",
        description:
          "Spring Security übernimmt die JWT-Authentifizierung, und BCrypt hasht die Passwörter. Verspätete Antworten aus früheren Sitzungen können die aktuelle Sitzung nicht überschreiben.",
      },
      tasks: {
        title: "Zugriff auf eigene Tasks",
        description:
          "Die API beschränkt den Zugriff auf Tasks des jeweils angemeldeten Kontos. Ich habe diese Zugriffskontrolle auch in der Produktionsumgebung überprüft. Das Frontend zeigt Änderungen sofort an und setzt sie bei einem Fehler zurück.",
      },
      clash: {
        description:
          "Der API-Key bleibt auf dem Server. Die Anfragen an die externe API erfolgen über Spring RestClient mit konfigurierbaren Timeouts. Das Backend validiert die Spielerdaten vor dem Speichern und liefert strukturierte Fehlerantworten.",
      },
      database: {
        title: "Datenbank & Migrationen",
        description:
          "PostgreSQL speichert Konten, Tasks und die jeweils aktuellen Spielerdaten. Flyway führt die Migrationen aus, und Hibernate prüft das Schema beim Start.",
      },
      tests: {
        title: "Tests & Release-Checks",
        description:
          "161 automatisierte Tests waren erfolgreich. Separat habe ich bei einer früheren Prüfung 20 manuelle Browser-Checks durchgeführt. Der Produktionsbuild ist durchgelaufen, und ESLint hat keine Probleme gemeldet.",
      },
      production: {
        title: "Betrieb in Produktion",
        description:
          "Die Anwendung läuft mit Docker Compose auf einem Ubuntu-VPS und ist über einen Cloudflare Tunnel per HTTPS erreichbar. Nginx ist auf die Loopback-Schnittstelle des Hosts beschränkt. Backend und Datenbank haben keine veröffentlichten Host-Ports.",
      },
    },
    stack: {
      title: "Technologie-Stack",
      categories: {
        frontend: "Frontend",
        backend: "Backend",
        data: "Datenbank",
        delivery: "Deployment & Tests",
      },
      mavenCredit:
        "Apache Maven und das zugehörige Logo sind Marken der {foundationLink}.",
      iconCredits: "Quellen der Icons",
    },
  },
  architecture: {
    title: "Der Weg einer Anfrage",
    description:
      "Wähl eine Komponente aus, um zu sehen, welche Rolle sie dabei spielt.",
    groupLabel:
      "Komponenten der Anwendung vom Browser bis zu den Backend-Diensten",
    overview:
      "React sendet API-Anfragen über Nginx an Spring Boot. Spring Boot verbindet sich über JDBC mit PostgreSQL und ruft die externe Clash of Clans API über HTTPS auf.",
    announcement: "{title}, {role}. {detail}",
    nodes: {
      react: {
        role: "Browser-App",
        detail:
          "React zeigt beide Tracker an, sendet API-Anfragen an dieselbe Website und speichert Spielerkarten in diesem Browser.",
      },
      nginx: {
        role: "Reverse Proxy",
        detail:
          "Nginx liefert die React-App aus und leitet /api-Anfragen an Spring Boot weiter. In Produktion nutzt das Rate Limiting die ursprüngliche Client-IP, die Nginx aus dem Cloudflare-Header wiederherstellt.",
      },
      spring: {
        role: "REST API",
        detail:
          "Spring Boot übernimmt die Anmeldung und fragt nur Tasks für das aktuelle Konto ab. Es ruft auch Spielerstatistiken ab und speichert die neuesten Datensätze.",
      },
      postgres: {
        role: "Datenbank",
        detail:
          "PostgreSQL speichert Konten, Tasks und die aktuellen Spielerdaten zum jeweiligen Spieler-Tag. Flyway führt die Migrationen aus, bevor Hibernate das Schema prüft.",
      },
      clash: {
        role: "Externe API",
        detail:
          "Spring Boot ruft Spielerstatistiken über HTTPS mit konfigurierbaren Timeouts ab. Der API-Key bleibt auf dem Server, und die App prüft die Antworten vor dem Speichern.",
      },
    },
  },
  roadmap: {
    title: "Was schon läuft und was als Nächstes kommt",
    completed: {
      status: "Abgeschlossen",
      items: {
        themes: "Beide Tracker im hellen und dunklen Design",
        languages: "Unterstützung für Englisch und österreichisches Standarddeutsch",
        authorization: "Anmeldung und Tests zur Kontentrennung bei Tasks",
        deployment: "Öffentliches Deployment mit HTTPS",
        ssh: "SSH nur mit Schlüssel und eine Firewall, die eingehend nur SSH zulässt",
        rateLimiting: "Rate Limiting pro IP-Adresse in Produktion",
        tests: "112 Backend- und 49 Frontend-Tests",
        backups: "Tägliche PostgreSQL-Backups mit 14 Tagen Aufbewahrung",
        recovery:
          "Wiederherstellung der Datenbank und automatischer Wiederanlauf nach einem Neustart",
      },
    },
    server: {
      status: "Als Nächstes am Server",
      items: {
        overnightBackup: "Das erste nächtliche Backup überprüfen",
        retention: "Prüfen, ob ältere Backups wie vorgesehen gelöscht werden",
        offsite:
          "Externe Backup-Kopien und Backup-Warnmeldungen automatisieren",
      },
    },
    planned: {
      status: "Geplant",
      items: {
        editing: "Tasks bearbeiten",
        recurring: "Wiederkehrende Tasks",
        calendar: "Kalender, Produktivitätsverlauf, Gewohnheiten und Ziele",
        progression: "Spielerfortschritt und historische Spieler-Snapshots",
        sync: "Gespeicherte Spielerkarten zwischen Geräten synchronisieren",
        refresh: "Geplante Aktualisierungen",
        mcp: "Anbindung über das Model Context Protocol",
      },
    },
  },
  developer: {
    title: "Über mich",
    location: "Wien, Österreich",
    portraitAlt: "Porträt von {name}",
    background:
      "Ich bin Softwareentwickler in Wien und habe fünf Semester Informations- und Kommunikationssysteme an der FH Technikum Wien studiert. Mein Schwerpunkt liegt auf Java und Spring Boot. Besonders interessieren mich Backend-Entwicklung, Anwendungssicherheit und Softwarearchitektur.",
    project:
      "Mit TrackHub habe ich mein Wissen praktisch angewendet und Erfahrungen im gesamten Entwicklungsprozess gesammelt – vom Entwurf der API und der Datenbank über die Umsetzung des Frontends und die Tests bis hin zum Deployment.",
    career:
      "Derzeit suche ich meine erste berufliche Einstiegsmöglichkeit in der Softwareentwicklung. Ich möchte meine Kenntnisse einbringen, von erfahrenen Entwicklern lernen und mich fachlich weiterentwickeln.",
    github: "GitHub-Profil",
  },
  footer: {
    navigation: "Fußzeilennavigation",
    github: "GitHub-Repository",
    attribution: "Entwickelt von {developerLink} in {location}.",
    affiliation:
      "Der Clash of Clans Tracker ist ein eigenständiges Projekt und steht in keiner Verbindung zu Supercell.",
  },
  screenshot: {
    open: "Screenshot „{title}“ vergrößern",
    dialog: "Screenshot „{title}“",
    zoomIn: "Vergrößern",
    zoomOut: "Bild einpassen",
    close: "Screenshot schließen",
    pan: "Vergrößerter Screenshot. Scrolle, um weitere Bildbereiche zu sehen.",
  },
};
