# TrackHub

[English](README.md) | [Deutsch](README.de.md)

**Live-Website** · [https://mytrackhub.eu](https://mytrackhub.eu)

Ich habe TrackHub als persönliches Full-Stack-Projekt entwickelt, um Java, Spring Boot, React, PostgreSQL, Anwendungssicherheit und Deployment praktisch einzusetzen. Im **Task Tracker** verwaltest du deine eigenen Tasks. Mit dem **Clash of Clans Tracker** suchst du Spieler anhand ihres Tags. Beide Tracker gibt es im hellen und dunklen Design.

TrackHub unterstützt Englisch und österreichisches Standarddeutsch über ein eigenes Übersetzungssystem auf Basis von React Context. Die Sprachauswahl bleibt in deinem Browser gespeichert.

[GitHub-Repository](https://github.com/ic23b050/trackhub)

## Screenshots

### Task Tracker im dunklen Design

![Dashboard des TrackHub Task Trackers mit 30 % erledigten Tasks, einem Fortschrittsbalken sowie Anzeigen für Priorität und Fälligkeit](docs/screenshots/task-tracker.png)

### Clash of Clans Tracker im hellen Design

![Clash of Clans Tracker mit zwei Spielerkarten und Statistiken zum Heimatdorf, zur Bauarbeiterbasis, zu Kämpfen und zu Spenden](docs/screenshots/coc-tracker.png)

## Was heute schon funktioniert

### Öffentliche Startseite · `/`

- Auf der Startseite kannst du dir das Projekt ansehen und die Screenshots per Tastatur in voller Größe öffnen. Die Navigation bleibt beim Scrollen sichtbar. In der Screenshot-Ansicht kannst du zoomen. Beim Schließen stellt sie den vorherigen Fokus und die Scrollposition wieder her.
- Du kannst dich direkt auf der Startseite abmelden. Wenn schon eine Sitzung gespeichert ist, lädt die App dein Profil erst, wenn du einen Tracker öffnest.

### Task Tracker · `/tasks`

- Nach der Registrierung kannst du dich anmelden und deine eigenen Tasks anlegen, erledigen, wieder öffnen oder löschen. Die Tasks bleiben in PostgreSQL gespeichert.
- Du siehst, wie viele Tasks es insgesamt gibt und wie viele offen oder erledigt sind. Dazu gibt es einen Prozentwert und einen Fortschrittsbalken.
- Du kannst eine niedrige, mittlere oder hohe Priorität setzen und bei Bedarf ein Fälligkeitsdatum angeben. Die Anzeige richtet sich nach deinem lokalen Kalender und verwendet Beschriftungen wie **Überfällig**, **Heute fällig** oder **Morgen fällig**.

### Clash of Clans Player Tracker · `/coc`

- Du kannst auch ohne Anmeldung nach Spielern suchen und dir Statistiken zum Heimatdorf, zur Bauarbeiterbasis, zu Kämpfen und zu Spenden ansehen.
- Du kannst mehrere Spielerkarten speichern und einzeln entfernen. Die Karten bleiben über `localStorage` auch nach dem Neuladen im selben Browser verfügbar.
- Nach jeder erfolgreichen Abfrage speichert PostgreSQL den aktuellen Spielerdatensatz zum jeweiligen Tag.

## Roadmap und Designvorschauen

Beide Tracker sind live. Auf der Startseite findest du außerdem zwei Designvorschauen mit Beispieldaten.

- **Kalender & Produktivität** · Noch nicht verfügbar. Die Vorschau zeigt Monatsplanung, eine Jahresübersicht, den Verlauf erledigter Tasks und Heatmaps. Dazu kommen Gewohnheiten, Ziele, Meilensteine und Serien.
- **Spielerübersicht** · Noch nicht verfügbar. Die Vorschau zeigt Stufen von Einheiten und Ausrüstung, Upgrade-Fortschritt, Trophäen- und Spendenverläufe, Spieler-Snapshots und Upgrade-Zeitlinien.
- **Model Context Protocol (MCP)** · Geplant, noch nicht verfügbar. Die Startseite skizziert, wie ein MCP-Server kompatiblen KI-Assistenten Zugriff auf TrackHub geben könnte. Du würdest dein Konto verknüpfen und selbst festlegen, worauf ein Assistent zugreifen darf.

Die visuellen Prototypen liegen auf `feature/calendar-view` und `feature/player-insights`. Ihre Screenshots sind auf der Live-Startseite zu sehen. Die Synchronisierung gespeicherter Spieler über das Konto, der Verlauf von Spieler-Snapshots und geplante Aktualisierungen stehen noch aus. Auch automatische Backups außerhalb des VPS und Benachrichtigungen bei Backup-Fehlern sind noch offen.

## Technologie-Stack

| Bereich       | Technologien                                                                                 |
| ------------- | -------------------------------------------------------------------------------------------- |
| Backend       | Java 21, Spring Boot 4, Spring MVC, Spring Security, Spring Data JPA, Hibernate, JJWT, Maven |
| Frontend      | React, React Router, Vite, Tailwind CSS, shadcn/ui, Axios                                    |
| Datenbank     | PostgreSQL 17, SQL-Migrationen mit Flyway                                                    |
| Infrastruktur | Docker Compose, mehrstufige Docker-Builds, Nginx                                             |
| Tests         | JUnit Jupiter, Mockito, Spring MockMvc, Testcontainers, Node.js Test Runner                  |

## Architektur

```mermaid
flowchart LR
    Browser["Browser · React SPA"] -->|"Seiten, Assets und /api-Anfragen"| Nginx["Nginx · Frontend-Container"]
    Nginx -->|"Leitet /api an Spring Boot weiter"| API["Spring Boot REST API"]
    API --> Auth["Authentifizierung und Tasks"]
    API --> Players["Spielersuche"]
    Auth -->|"Konten und zugehörige Tasks"| DB[("PostgreSQL")]
    Players -->|"Aktuelle Spielerdatensätze"| DB
    Players -->|"HTTPS über RestClient"| Clash["Clash of Clans API"]
    Browser -->|"Bearer-Token und gespeicherte Spielerkarten"| Storage["localStorage im Browser"]
    API -->|"Flyway-Migrationen, danach Schema-Prüfung mit Hibernate"| DB
```

### Technische Entscheidungen

- **REST-API und Validierung.** Spring MVC verwendet DTOs für Anfragen und Antworten, etwa beim Anlegen und Ändern von Tasks. Bean Validation prüft Eingaben wie den Titel und den Erledigt-Status. Die API liefert strukturierte Fehlerantworten mit Fehlercodes und gegebenenfalls Hinweisen zu einzelnen Feldern.
- **Authentifizierung und Zugriff auf Tasks.** Spring Security übernimmt die stateless Authentifizierung über einen Filter, der mit JJWT die Signatur und Gültigkeitsdauer von Tokens prüft. Die App hasht Passwörter mit BCrypt. Ich habe die Repository-Abfragen auf das angemeldete Konto beschränkt. So gilt die Zugriffskontrolle beim Auflisten, Ändern und Löschen. Bei einem fehlenden Task oder einem Task aus einem anderen Konto kommt dieselbe Antwort zurück: `404 TASK_NOT_FOUND`.
- **Sitzungen im Frontend und Änderungen an Tasks.** Profilanfragen und `401`-Antworten auf geschützte Anfragen werden der jeweiligen Sitzung zugeordnet. Dadurch kann eine verspätete Antwort aus einer früheren Sitzung weder ein altes Profil wiederherstellen noch eine neuere Anmeldung beenden. Das Frontend bricht überholte Ladeanfragen ab und zeigt Änderungen sofort an. Schreibvorgänge für denselben Task laufen der Reihe nach. Schlägt eine Änderung fehl, nimmt das Frontend genau diese Änderung zurück.
- **Clash of Clans API.** Der Browser kodiert den Spieler-Tag für die URL. Ein eigener Spring `RestClient` verwendet den API-Key im Backend. Das Backend prüft die Antwort der externen API, bevor es die Daten speichert. Bei Ausfällen, Timeouts und ungültigen Antworten gibt es strukturierte Fehler zurück.
- **Datenbankschema.** Flyway führt versionierte SQL-Migrationen aus. Danach prüft Hibernate das Schema mit `ddl-auto=validate`. V3 legt die Clash-Tabellen in einer neuen Datenbank an. Bei einem vorhandenen, von Hibernate erzeugten Schema prüft die Migration die Kompatibilität, bevor sie es übernimmt.
- **Auslieferung der Anwendung.** Mithilfe mehrstufiger Docker-Builds werden die Spring-Boot- und React-Anwendungen in Docker-Images überführt. Nginx stellt die React-Routen bereit, speichert statische Ressourcen mit Fingerprint im Cache und leitet `/api`-Anfragen an das Spring-Boot-Backend weiter. Rate Limiting gilt pro IP für Anmeldung, Registrierung und Spielersuche. Wird ein Limit überschritten, liefert Nginx eine strukturierte HTTP-`429`-Antwort.

Für die Zuweisung einer Verbindung aus dem Pool, den TCP-Verbindungsaufbau und den TLS-Handshake gilt jeweils ein **Timeout von 2 Sekunden**. Dazu kommt ein **Read-Timeout von 5 Sekunden**, wenn beim Empfang von Headern oder Body-Daten nichts ankommt. Solange der angefragte Server weiterhin Daten sendet, kann die Übertragung der Antwort länger dauern. Mit `CLASH_API_CONNECT_TIMEOUT` und `CLASH_API_RESPONSE_TIMEOUT` kannst du die Standardwerte im Backend überschreiben, etwa mit `750ms` oder `5s`. Bei Compose übergibst du die Variablen in der Umgebung des Backend-Dienstes.

## Deployment in Produktion

Ich deploye von `main` auf einen Contabo VPS mit Ubuntu 24.04 LTS. Docker Compose startet Nginx, Spring Boot und PostgreSQL. Cloudflare übernimmt das öffentliche HTTPS und leitet Anfragen über einen Tunnel an Nginx auf der Loopback-Schnittstelle des VPS weiter. Backend und Datenbank haben keine veröffentlichten Host-Ports. SSH verwendet Public-Key-Authentifizierung. Root-Login, Passwort-Authentifizierung und keyboard-interactive Authentifizierung sind deaktiviert. Die Firewall erlaubt eingehende Verbindungen nur über den SSH-Port (22/TCP).

Für PostgreSQL sind tägliche Backups mit 14 Tagen Aufbewahrung eingerichtet. Ein Backup wurde in eine separate Datenbank eingespielt und die wiederhergestellten Daten wurden überprüft. Zusätzlich wurde der VPS neu gestartet, um zu prüfen, ob TrackHub ohne manuellen Start der Container wieder verfügbar ist. In Produktion habe ich kontrolliert, dass Task-Listen und Statistiken zwischen Konten getrennt bleiben. Beim Versuch, den Task eines anderen Kontos zu erledigen, seine Priorität oder Fälligkeit zu ändern oder ihn zu löschen, kam `404 TASK_NOT_FOUND` zurück. Der ursprüngliche Task blieb unverändert.

Die Anleitung beschreibt die Servereinrichtung, den Release-Ablauf, den Backup-Zeitplan und die Wiederherstellung. [Deployment-Anleitung](docs/DEPLOYMENT.de.md)

## Lokal mit Docker Compose starten

Verwende Docker Desktop oder Docker Engine mit dem Compose-Plugin. Java und Node laufen für den Build in den Images. Du brauchst die Laufzeitumgebungen am Host nur für Entwicklungsbefehle, die du direkt ausführst. Für die Spielersuche musst du die öffentliche IP-Adresse für ausgehende Verbindungen deines Backends beim Clash of Clans API-Key freigeben.

1. Kopiere bei der ersten Einrichtung die Vorlage im Hauptverzeichnis des Repositorys und trage deine lokalen Werte ein.

   ```bash
   cp .env.example .env
   ```

2. Baue die Images und starte Datenbank, Backend und Frontend.

   ```bash
   docker compose --env-file .env up -d --build
   docker compose --env-file .env ps
   ```

3. Öffne die Startseite und wähle einen Tracker aus. Falls das Backend noch startet oder der Start fehlschlägt, schau mit `docker compose --env-file .env logs backend` in die Logs. [http://localhost:5173](http://localhost:5173)

Nginx ist nur über Loopback erreichbar. Backend und Datenbank sind im Compose-Netzwerk erreichbar und haben keine veröffentlichten Host-Ports.

Compose verwendet standardmäßig den Projektnamen `trackhub` und speichert PostgreSQL-Daten in `trackhub_studytrack_data` (Volume-Schlüssel `studytrack_data`). Wenn du das vorhandene Volume `studytracker_studytrack_data` weiterverwenden willst, setze vor dem Start `COMPOSE_PROJECT_NAME=studytracker` in `.env` und behalte die bisherigen Datenbankeinstellungen bei. Behalte das Volume auch beim Neubau oder Neuerstellen der Container. Änderungen an den Datenbankwerten in `.env` initialisieren ein vorhandenes Volume nicht erneut und ändern auch seine Zugangsdaten nicht.

### Umgebungsvariablen

Lass die befüllte `.env` außerhalb der Versionsverwaltung. Die Vorlage liegt im Repository. [Beispieldatei für Umgebungsvariablen](.env.example)

| Variable               | Zweck                                                                                                                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `COMPOSE_PROJECT_NAME` | Optional. Standardwert `trackhub`. Mit `studytracker` verwendest du das alte Volume weiter.                                                                                  |
| `POSTGRES_DB`          | Name der PostgreSQL-Datenbank.                                                                                                                                               |
| `POSTGRES_USER`        | PostgreSQL-Login-Rolle für Spring Boot.                                                                                                                                      |
| `POSTGRES_PASSWORD`    | Passwort für die PostgreSQL-Rolle.                                                                                                                                           |
| `JWT_SECRET`           | Zufälliger Signaturschlüssel mit mindestens 32 Byte in UTF-8. Du kannst zum Beispiel die Ausgabe von `openssl rand -base64 32` verwenden.                                    |
| `JWT_EXPIRATION`       | Gültigkeitsdauer des Tokens in Millisekunden. Standardwert `3600000` (eine Stunde). Kürzere Gültigkeitszeiten können das Risiko bei einem kompromittierten Token reduzieren. |
| `CLASH_API_KEY`        | Serverseitiger API-Key für die Clash of Clans API.                                                                                                                           |

## Entwicklung und Builds

### Backend

Verwende JDK 21. Wenn du Spring Boot direkt starten willst, brauchst du eine PostgreSQL-Datenbank, die vom Host erreichbar ist. Exportiere `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `JWT_SECRET` und `CLASH_API_KEY`. Für eine lokale Datenbank namens `trackhub` lautet die JDBC-URL beispielsweise `jdbc:postgresql://localhost:5432/trackhub`. Compose übergibt die Datenbankwerte, wenn du in Containern arbeitest. Das Backend hört standardmäßig auf Port 8080 zu.

```bash
cd backend
bash ./mvnw spring-boot:run
```

Das Backend paketierst du mit `bash ./mvnw -DskipTests package` im Verzeichnis `backend/`. Die JAR-Datei landet in `backend/target/`. Verwende in PowerShell `.\mvnw.cmd` statt `bash ./mvnw`.

### Frontend

Verwende Node.js ab 22.13 in der 22.x-Reihe oder ab Version 24, jeweils mit npm. Damit erfüllst du die Voraussetzungen von Vite und ESLint.

```bash
cd frontend
npm ci
npm run dev
```

Der Vite-Server stellt die Oberfläche bereit. API-Anfragen verwenden den relativen Pfad `/api`. Für End-to-End-Tests kannst du den Compose-Einstiegspunkt verwenden oder einen lokalen Proxy einrichten, der `/api` an Spring Boot weiterleitet und dabei den Präfix entfernt. Stoppe zuerst das Compose-Frontend, wenn du Port 5173 für Vite brauchst.

Mit `npm run build` in `frontend/` landet das Produktionsbundle in `dist/`. Mit `npm run lint` startest du ESLint.

## Tests

Der aktuelle Teststand umfasst **161 bestandene automatisierte Tests**, davon **112 Backend-Tests** und **49 Frontend-Tests**. ESLint meldete weder Fehler noch Warnungen, und der Produktionsbuild war erfolgreich. Separat habe ich 20 manuelle Regressionstests im Browser durchgeführt. Die Prüfung in Produktion umfasst auch Zugriffskontrolle und Wiederherstellung. [Abgeschlossene Prüfungen in Produktion](docs/DEPLOYMENT.de.md#abgeschlossene-prüfungen-in-produktion)

### Backend

Starte Docker und führe die Tests vom Hauptverzeichnis des Repositorys aus.

```bash
cd backend
bash ./mvnw clean verify
```

Die Tests prüfen Controller-Antworten und Validierung, ungültige Zugangsdaten, abgelaufene und manipulierte JWTs, den Zugriff auf eigene Tasks, die Speicherung in der Datenbank und die externe API-Integration. Die Tests mit vollständigem Anwendungskontext starten PostgreSQL 17 über Testcontainers, führen die Flyway-Migrationen V1–V3 aus und prüfen das Schema.

Die 65 Testfälle für die Clash-Spielersuche verwenden lokale HTTP-Stubs und Dummy-Zugangsdaten. Sie decken erfolgreiche Antworten, HTTP-Fehler der externen API, Verbindungsfehler, Lese-Timeouts, fehlerhafte Payloads, Antwortvalidierung, den Schutz von Zugangsdaten und die sichere Speicherung ab.

### Frontend

Starte die Node.js-Tests und ESLint vom Hauptverzeichnis des Repositorys aus.

```bash
cd frontend
node --test
npm run lint
```

Die Tests verwenden simulierte Antworten und prüfen den Ablauf von Sitzungen, verspätete Antworten, die Reihenfolge und das Zurücksetzen von Task-Änderungen sowie Fehler und Rate Limiting bei der Spielersuche.

## Projektstruktur

```text
trackhub/
├── backend/
│   ├── src/main/java/com/anwar/   # Authentifizierung, Tasks und Clash-Integration
│   ├── src/main/resources/       # Anwendungskonfiguration und db/migration/
│   └── src/test/java/com/anwar/   # Controller- und Integrationstests
├── frontend/
│   ├── src/pages/                # Seiten für die beiden Tracker
│   ├── src/components/           # Formulare, Task-Listen, Spielerkarten und UI
│   ├── src/hooks/                # Zustand für Anmeldung, Tasks und Spieler
│   ├── src/services/             # Gemeinsamer Axios-Client und Spielersuche
│   └── nginx.conf                # SPA-Fallback und API-Routing
├── deploy/                       # Konfigurationsvorlagen für Produktion
├── docs/
│   ├── DEPLOYMENT.md             # Servereinrichtung und Wartung auf Englisch
│   ├── DEPLOYMENT.de.md          # Servereinrichtung und Wartung auf Deutsch
│   └── screenshots/              # Screenshots der beiden Tracker
├── .env.example                  # Vorlage für die lokale Konfiguration
└── compose.yaml                  # Dienste für Frontend, Backend und PostgreSQL
```

## Aktuelle Einschränkungen

- Gespeicherte Spielerkarten bleiben im gleichen Browser. Für Live-Abfragen brauchst du eine erreichbare Clash of Clans API und einen gültigen Key.
- Produktion läuft auf einem VPS. Backups auf einen anderen Rechner übertrage ich derzeit manuell. Der erste geplante nächtliche Backup-Lauf und das tatsächliche Löschen abgelaufener Backups auf dem VPS sind noch nicht überprüft.
- Eine umfassende Prüfung von Sicherheit, Abhängigkeiten und Lizenzen steht noch aus.
