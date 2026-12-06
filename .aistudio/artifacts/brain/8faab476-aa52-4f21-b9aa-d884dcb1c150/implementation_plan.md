# GDG Damanhour — Official Community Hub & Event Portal

A bilingual (English and Arabic with full RTL/LTR support) community web portal and organizer platform for **GDG Damanhour** (Google Developer Group Damanhour), engineered as a clean, self-contained full-stack repository ready to publish on GitHub.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> The plan below incorporates all four choices you confirmed during discovery. Please review the remaining architectural defaults (local server persistence and GitHub repository packaging) before approving.

- **Confirmed Project Type**: Official community hub and event portal for GDG Damanhour.
- **Confirmed Core Modules**: Events calendar with RSVP registration, speakers/organizers/team directory, tech tracks & learning resources library, and an organizer dashboard to manage events and community posts.
- **Confirmed Visual Aesthetic**: Clean Google-inspired tech editorial light theme with crisp neutral surfaces, hairline borders, and disciplined Cobalt Blue primary accents.
- **Confirmed Localization**: Bilingual English and Arabic interface with seamless RTL (`dir="rtl"`) and LTR (`dir="ltr"`) layout switching.
- **Recommended Default — Zero-Config Persistence for GitHub**: Rather than requiring external cloud credentials before a contributor can run the project locally, the app pairs a React frontend with an Express backend (`server.ts`) and a structured local data store seeded with GDG Damanhour content. Anyone cloning the repo from GitHub can run it immediately with a single command.

---

### 1. Overview & Core Concept

- **What It Does**: Serves as the central digital home for developers, students, and tech leads across Damanhour and Beheira Governorate. Visitors can explore upcoming meetups and DevFest sessions on a list or monthly calendar, reserve seats with instant confirmation passes, browse chapter organizers and speakers, study curated Google-ecosystem learning tracks, and read chapter announcements. Organizers can sign in to publish events, manage community posts, and export attendee RSVP lists.
- **Target Audience / Persona**:
  - *Local Developers & University Students*: Discovering workshops, RSVPing to Study Jams, and following curated Web, Android, Flutter, Cloud, and AI learning paths in English or Arabic.
  - *Chapter Organizers & Core Team*: Updating event schedules, tracking seat capacity, exporting attendee rosters, and publishing chapter announcements without editing code.
  - *Open-Source Contributors on GitHub*: Forking, customizing, and deploying a well-documented, self-contained chapter portal template.
- **Key Value**: Combines a polished editorial community experience with real full-stack event/RSVP persistence and bilingual RTL support in a repository clean enough to showcase and maintain on GitHub.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Community Discovery (Landing & Hero)**: Visitors arrive at an editorial hero showcasing GDG Damanhour's mission, regional presence in Beheira Governorate, next flagship event spotlight, and an immediate `EN | العربية` language switch in the hero utility bar alongside a primary `Explore Events` action.
  2. **Events Calendar & RSVP Flow**: Users switch between **Grid/List View** and **Monthly Calendar View**, filter by track (Web, Android, AI/ML, Cloud, Flutter) or status (Upcoming / Past), open an event detail drawer with agenda and speaker lineup, and complete a validated RSVP form (name, email, role/university, track interest) to receive an instant pass confirmation with live seat count updates.
  3. **Directory & Tech Tracks Flow**: Visitors search and filter the **Speakers & Team Directory** (Chapter Leads, Core Organizers, Guest Speakers) with direct GitHub/LinkedIn links, and browse **Tech Tracks & Resources** where resources can be filtered by difficulty and bookmarked locally for study progress.
  4. **Organizer Dashboard Flow**: Switching to the Organizer view reveals a dedicated sidebar workspace (`260px` on desktop) to create/edit/delete events, publish or update community announcements/posts, and inspect/export event RSVPs as CSV. When no environment passcode is configured yet, an inline first-run setup flow lets the chapter lead claim an organizer passcode securely.
- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Google-inspired tech editorial light aesthetic—high clarity, generous whitespace, crisp geometric structure, and subtle 1px hairline separation instead of heavy drop shadows or stacked rounded card-boxes.
  - *Color Palette & Mood (60-30-10 Discipline)*:
    - `60%` Dominant Neutral Canvas: `#FAFAFA` (`--bg-canvas`) and `#FFFFFF` (`--bg-surface`).
    - `30%` Structural Surfaces & Typography: `#F1F5F9` (`--bg-subtle`), `#E2E8F0` (`--border-hairline`), `#0F172A` (`--text-primary`), `#475569` (`--text-secondary`).
    - `10%` Focused Accent Budget: Google Developer Blue `#1A73E8` (`--accent-primary`) for primary CTAs, active tabs, and focus rings; restrained semantic status accents (`#188038` Open/Active, `#E37400` Limited Seats, `#D93025` Full/Alert) always paired with explicit text labels.
  - *Typography & Hierarchy*:
    - *Latin Pairings*: `Plus Jakarta Sans` (display/headings with tight tracking) paired with `DM Sans` (body prose at `15px–16px`, `1.6` line-height) and `JetBrains Mono` (`tabular-nums`) for event dates, seat counters, and metrics.
    - *Arabic Pairings*: `Cairo` (display/headings) paired with `IBM Plex Sans Arabic` (body prose) activated automatically when `dir="rtl"` is toggled.
    - *Scale*: Hero display `clamp(2.25rem, 4vw, 3.5rem)` with `text-wrap: balance` to prevent orphan trailing words; section headings `24px–32px`; quiet metadata `12px–13px`.
  - *Component Styling & Layout*:
    - **3-Zone Top Bar Contract**: Single-row header (`gap-8`) containing `[GDG Damanhour wordmark]` — `[4–5 single-line nav links: Events, Directory, Tracks, Updates, Organizer]` — `[1 primary CTA: Join Next Event]`.
    - **Zero-Pill Metadata Discipline**: Event dates, tracks, seat counts, and difficulty levels render as clean unboxed inline text separated by `·` rather than pill capsules. Segmented tabs and filter buttons use clean rounded-md interactive controls.
    - **Single-Elevation & Spatial Math**: Flat surfaces with 1px hairline borders; container padding (`24px`) $\ge$ inner element gaps (`16px`); matched `items-stretch` 2-column hero split with an adjacent 4-metric community proof strip directly below.
- **Interactive Feedback & Motion**:
  - Compositor-only transitions (`transform`, `opacity`) settling within `150ms–200ms`, respecting `prefers-reduced-motion`.
  - Explicit loading skeletons, empty filter states with clear reset actions, inline form validation messages, and non-blocking confirmation banners upon RSVP submission or organizer updates.
- **Visual Media Plan**:
  - High-resolution generated photography/editorial imagery for the hero community gathering, flagship DevFest auditorium banner, and workshop/speaker spotlight frames, backed by resilient CSS/SVG fallback containers so no broken image states ever appear.

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Self-Contained Express + JSON File Persistence vs. External Cloud Database**
  - *Chosen Approach*: Run an Express backend alongside Vite (`tsx server.ts`) that reads and writes structured data in a local server data file, pre-seeded with realistic GDG Damanhour events, tracks, speakers, and posts.
  - *Why*: Because the primary goal is publishing a **GDG Damanhour** project to GitHub, contributors and evaluators can clone and run the full-stack application immediately without setting up third-party API keys or cloud database credentials.
  - *Alternatives Considered*: Firebase Firestore or hosted PostgreSQL—both add provisioning friction for anyone cloning the public GitHub repository, though the clean REST API boundary makes swapping in a database later straightforward.
- **Decision 2: Placement of the Bilingual `EN | العربية` Toggle**
  - *Chosen Approach*: Place the interactive language & RTL/LTR switcher prominently inside the Hero utility toolbar, inside the mobile navigation drawer, inside the Organizer sidebar header, and in the Footer—keeping the main Top Bar strictly aligned with the 3-zone header contract.
  - *Why*: Preserves uncluttered top navigation while keeping bilingual switching one click away on every screen and properly flipping `document.documentElement.dir` (`ltr` / `rtl`) and `lang` (`en` / `ar`).
- **Decision 3: GitHub Repository Readiness**
  - *Chosen Approach*: Include a clean, publication-grade `README.md` (with badges/overview, tech stack, local setup, environment variables, and project structure summary), `LICENSE` (MIT), `CONTRIBUTING.md`, `.env.example`, and clean `.gitignore` rules ignoring local runtime data overrides and build output.
  - *Why*: Ensures the codebase is immediately presentable as an official open-source community repository on GitHub.

---

### 4. Technical Architecture & Data Strategy

- **Architecture & Component Diagram**:

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Browser Client (React SPA)                        │
│  ┌──────────────────┐  ┌─────────────────────┐  ┌──────────────────────┐  │
│  │  i18n & RTL/LTR  │  │   Public Portal     │  │  Organizer Workspace │  │
│  │  Context (EN/AR) │  │  - Hero & Spotlight │  │  - Event CRUD Form   │  │
│  │                  │  │  - Events Calendar  │  │  - Posts Publisher   │  │
│  │                  │  │  - RSVP Modal/Pass  │  │  - RSVP Roster & CSV │  │
│  │                  │  │  - Directory & Tracks│ │  - Auth Gate / Setup │  │
│  └────────┬─────────┘  └──────────┬──────────┘  └──────────┬───────────┘  │
└───────────┼───────────────────────┼────────────────────────┼──────────────┘
            │                       │ REST JSON + Bearer Token
            ▼                       ▼                        ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    Express API & Vite Server (Port 3000)                  │
│  ┌──────────────────────────────────────────────────────────────────────┐ │
│  │  Input Validation · Scrypt Passcode Auth · Rate/Capacity Guards      │ │
│  ├───────────────┬──────────────────┬──────────────────┬────────────────┤ │
│  │ /api/events   │ /api/rsvps       │ /api/posts       │ /api/directory │ │
│  │ (GET, POST,   │ (POST register,  │ (GET, POST,      │ /api/tracks    │ │
│  │  PUT, DELETE) │  GET roster/CSV) │  PUT, DELETE)    │ (GET + filter) │ │
│  └───────┬───────┴────────┬─────────┴────────┬─────────┴───────┬────────┘ │
│          └────────────────┴──────────────────┴─────────────────┘          │
│                                   │ Atomic Read/Write                     │
│                                   ▼                                       │
│                    Server JSON Store + Seed Snapshot                      │
└───────────────────────────────────────────────────────────────────────────┘
```

- **Data Model & State**:
  - **Event**: `id`, bilingual `title` / `titleAr`, bilingual `summary` / `summaryAr`, `date`, `time`, `location` / `locationAr`, `track` (`Web`, `Android`, `AI`, `Cloud`, `Flutter`), `format` (`Workshop`, `Meetup`, `DevFest`, `Study Jam`), `capacity`, `registeredCount`, `speakers[]`, `agenda[]`, `imageUrl`.
  - **RSVP**: `id`, `eventId`, `fullName`, `email`, `affiliation`, `role`, `createdAt`, `ticketCode` (duplicate email check per event and capacity enforcement).
  - **DirectoryMember**: `id`, bilingual `name` / `nameAr`, bilingual `role` / `roleAr`, `category` (`Lead`, `Organizer`, `Speaker`), `specialty`, bilingual `bio` / `bioAr`, `links` (`github`, `linkedin`), `avatarUrl`.
  - **TechTrack & Resource**: `id`, `name` / `nameAr`, `description` / `descriptionAr`, `colorToken`, and nested learning resources (`title`, `type`, `level`, `duration`, `url`) with client-persisted completion bookmarks.
  - **CommunityPost**: `id`, bilingual `title` / `titleAr`, bilingual `excerpt` / `excerptAr`, bilingual `body` / `bodyAr`, `category`, `publishedAt`, `authorName`.
- **Interactive Component & State Mapping**:
  - *Top Navigation & Route/View Switcher*: Switches seamlessly between Public Portal sections (`Events`, `Directory`, `Tracks`, `Updates`) and the `Organizer` workspace without full-page reloads.
  - *Events Explorer & Calendar*: Supports search input, track/status segmented filters, toggle between List and Interactive Monthly Calendar grid, and clicking any event opens the Detail + RSVP Drawer.
  - *RSVP Form*: Validates name and email format client- and server-side, prevents duplicate registration or over-capacity booking, updates event seat counts immediately, and displays a downloadable/printable confirmation pass.
  - *Organizer Workspace*: Verifies organizer session via `Authorization: Bearer` token held strictly in React memory; supports creating/editing/deleting events, publishing/deleting community announcements, and exporting attendee lists as sanitized CSV.
- **Security & Data Integrity Safeguards**:
  - Organizer routes enforce server-side bearer token verification (`scrypt`-hashed passcodes via `ORGANIZER_PASSCODE` in `.env` or an atomic one-time first-run setup flow), keeping tokens in memory rather than browser storage.
  - All user inputs (RSVPs, event forms, community posts) are validated on the server for types, lengths, email format, and safe `https://` URLs, while React text bindings prevent raw HTML injection.
  - CSV attendee exports neutralize spreadsheet formula prefixes, and server file writes remain strictly confined to the designated server data directory.
