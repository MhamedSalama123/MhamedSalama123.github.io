/*
 * PORTFOLIO SETTINGS + HAND-WRITTEN PROJECT DETAILS
 * -------------------------------------------------
 * Every public repo on GitHub shows up on the site automatically.
 * Use this file only when you want MORE than the automatic card:
 *   - list a repo in `featured` to show it as a big panel at the top
 *   - add an entry in `details` to give it bilingual text, features and a stack
 *
 * Repos without an entry here still appear, using their GitHub description.
 * Tip: write the GitHub description as  "English text || Deutscher Text"
 *      and the site shows the right half in each language.
 * To hide a repo from the site: add the topic "portfolio-hide" to it on GitHub.
 */
window.PORTFOLIO = {
  githubUser: "MhamedSalama123",

  // Contact form: messages are delivered to this address by FormSubmit (free, no account).
  // The FIRST message triggers a one-time "Activate form" email from FormSubmit: click it once.
  // After activating, FormSubmit also emails you a random code; put it here to hide your address from the page source.
  contactEmail: "ms0491215@gmail.com",
  formsubmitCode: "",

  // Optional alternative: a key from https://web3forms.com (used instead of FormSubmit when filled in).
  web3formsKey: "7e112318-f58a-480b-ad95-cd0e30ad0a8f",

  // Repos never shown (the portfolio itself, profile README repo)
  exclude: ["MhamedSalama123.github.io", "MhamedSalama123", "portfolio"],

  // Order of the big panels at the top
  featured: ["teamflow", "Reise--und-Kalenderverwaltungsplattform", "KarriereScout"],

  details: {
    "teamflow": {
      title: { en: "TeamFlow", de: "TeamFlow" },
      kind:  { en: "Full-stack project · AI-powered", de: "Full-Stack-Projekt · mit KI" },
      tagline: {
        en: "Team collaboration with Kanban, real-time chat and an AI assistant",
        de: "Teamarbeit mit Kanban, Echtzeit-Chat und KI-Assistent"
      },
      summary: {
        en: "A full-stack team collaboration app. Teams work in workspaces with role-based membership, plan projects on a drag-and-drop Kanban board, chat in real time with file attachments and get in-app notifications. A built-in AI assistant (Claude) summarizes projects, generates tasks and answers questions about them.",
        de: "Eine Full-Stack-App für Teamarbeit. Teams arbeiten in Workspaces mit rollenbasierter Mitgliedschaft, planen Projekte auf einem Kanban-Board per Drag-and-drop, chatten in Echtzeit mit Dateianhängen und erhalten In-App-Benachrichtigungen. Ein integrierter KI-Assistent (Claude) fasst Projekte zusammen, erstellt Aufgaben und beantwortet Fragen dazu."
      },
      features: {
        en: [
          "AI assistant (Claude): summarizes projects, generates tasks and answers questions",
          "Real-time collaboration: Kanban board and project chat over WebSocket/STOMP, with file attachments",
          "Workspaces & roles: owner, admin and member roles, invitations and per-project file management",
          "Secure sign-in: JWT, Google OAuth, email verification and password reset",
          "Tested & containerized: Flyway migrations, Testcontainers and Vitest tests, one docker compose up"
        ],
        de: [
          "KI-Assistent (Claude): fasst Projekte zusammen, erstellt Aufgaben und beantwortet Fragen",
          "Echtzeit-Zusammenarbeit: Kanban-Board und Projekt-Chat über WebSocket/STOMP, mit Dateianhängen",
          "Workspaces & Rollen: Owner, Admin und Member, Einladungen und Dateiverwaltung pro Projekt",
          "Sichere Anmeldung: JWT, Google OAuth, E-Mail-Verifizierung und Passwort-Reset",
          "Getestet & containerisiert: Flyway-Migrationen, Tests mit Testcontainers und Vitest, ein docker compose up"
        ]
      },
      stack: [
        { label: { en: "Backend", de: "Backend" }, items: ["Spring Boot 4", "Java 21", "Spring Security", "JWT", "WebSocket/STOMP", "JPA", "Flyway"] },
        { label: { en: "Frontend", de: "Frontend" }, items: ["Angular 21", "TypeScript", "Signals", "RxJS", "Tailwind CSS"] },
        { label: { en: "Data, AI & ops", de: "Daten, KI & Betrieb" }, items: ["PostgreSQL", "Claude API", "Docker Compose", "Testcontainers", "Vitest"] }
      ],
      flow: {
        en: ["Angular UI", "REST + WebSocket", "Spring Boot", "PostgreSQL", "Claude AI"],
        de: ["Angular-UI", "REST + WebSocket", "Spring Boot", "PostgreSQL", "Claude-KI"]
      }
    },

    "Reise--und-Kalenderverwaltungsplattform": {
      title: { en: "SEP: Trip & Calendar Platform", de: "SEP: Reise- & Kalenderplattform" },
      kind:  { en: "University project · team", de: "Uniprojekt · Team" },
      summary: {
        en: "A web platform for friend groups planning shared trips. Users keep a personal calendar, group events into trips, and track costs against a budget. Bookings are parsed from email by AI and placed on a shared calendar.",
        de: "Eine Webplattform für Freundesgruppen, die gemeinsame Reisen planen. Nutzer führen einen persönlichen Kalender, fassen Termine zu Reisen zusammen und behalten Kosten und Budget im Blick. Buchungen werden per KI aus E-Mails ausgelesen und im gemeinsamen Kalender eingetragen."
      },
      features: {
        en: [
          "AI booking parser: email upload, IMAP or Gmail to calendar events",
          "Trips that group events, with shared expenses and budgets",
          "Invite friends to trips or single events, with per-friend privacy control",
          "Layered Spring backend: controllers, services, DTOs, JPA entities, repositories",
          "JUnit and Jasmine/Karma tests; the full stack runs with one docker compose up"
        ],
        de: [
          "KI-Buchungsparser: E-Mail-Upload, IMAP oder Gmail direkt in Kalendertermine",
          "Reisen, die Termine bündeln, mit geteilten Ausgaben und Budgets",
          "Freunde zu Reisen oder einzelnen Terminen einladen, mit Privatsphäre pro Freund",
          "Geschichtetes Spring-Backend: Controller, Services, DTOs, JPA-Entitäten, Repositories",
          "Tests mit JUnit und Jasmine/Karma; der gesamte Stack startet mit einem docker compose up"
        ]
      },
      stack: [
        { label: { en: "Backend", de: "Backend" }, items: ["Java", "Spring Boot", "JPA", "REST", "Gradle"] },
        { label: { en: "Frontend", de: "Frontend" }, items: ["Angular", "TypeScript", "CSS"] },
        { label: { en: "Data & ops", de: "Daten & Betrieb" }, items: ["PostgreSQL", "Docker Compose", "JUnit", "Karma"] }
      ],
      flow: {
        en: ["booking email", "AI parser", "REST API", "PostgreSQL", "shared calendar"],
        de: ["Buchungs-E-Mail", "KI-Parser", "REST-API", "PostgreSQL", "gemeinsamer Kalender"]
      }
    },

    "KarriereScout": {
      title: { en: "KarriereScout", de: "KarriereScout" },
      kind:  { en: "Personal project · solo", de: "Eigenes Projekt · solo" },
      summary: {
        en: "A self-hosted job-hunting dashboard for the German market. It scrapes StepStone, Indeed and LinkedIn, filters postings by keyword, scores each one against your CV ATS-style, and tracks the application pipeline in a local web UI.",
        de: "Ein selbst gehostetes Dashboard für die Jobsuche in Deutschland. Es durchsucht StepStone, Indeed und LinkedIn, filtert Stellen nach Stichwörtern, bewertet jede Anzeige ATS-artig gegen den Lebenslauf und verfolgt den Bewerbungsstand in einer lokalen Web-Oberfläche."
      },
      features: {
        en: [
          "Multi-source scraping with Playwright, requests and BeautifulSoup",
          "Résumé-fit scoring from PDF or DOCX, with category breakdown and suggestions",
          "Pipeline: New → Applying → Applied → Ignored",
          "Scheduled scans and phone push notifications via ntfy.sh",
          "Config in TOML or the in-app settings sidebar; light and dark mode"
        ],
        de: [
          "Scraping mehrerer Quellen mit Playwright, requests und BeautifulSoup",
          "Lebenslauf-Matching aus PDF oder DOCX, mit Kategorien und Verbesserungsvorschlägen",
          "Pipeline: Neu → In Bearbeitung → Beworben → Ignoriert",
          "Geplante Suchläufe und Push-Benachrichtigungen aufs Handy über ntfy.sh",
          "Konfiguration per TOML oder In-App-Einstellungen; heller und dunkler Modus"
        ]
      },
      stack: [
        { label: { en: "Backend", de: "Backend" }, items: ["Python", "Flask", "REST"] },
        { label: { en: "Scraping & parsing", de: "Scraping & Parsing" }, items: ["Playwright", "BeautifulSoup", "pypdf", "python-docx"] },
        { label: { en: "Data & UI", de: "Daten & UI" }, items: ["SQLite", "HTML", "CSS", "JavaScript"] }
      ],
      flow: {
        en: ["job boards", "scraper", "keyword filter", "ATS score", "pipeline"],
        de: ["Jobbörsen", "Scraper", "Stichwortfilter", "ATS-Score", "Pipeline"]
      }
    }
  }
};
