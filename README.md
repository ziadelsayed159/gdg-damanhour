# GDG Damanhour — Official Community Hub & Event Portal

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-20%2B-188038.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-1A73E8.svg)](https://react.dev/)

Official bilingual (**English / العربية** with full **LTR / RTL** support) community portal, events calendar, RSVP registration system, tech tracks library, and organizer workspace for **Google Developer Group Damanhour** (Beheira Governorate, Egypt).

---

## Features

- **Bilingual English & Arabic Interface**: Instant language switching with automatic `dir="rtl"` / `dir="ltr"` layout mirroring and paired `Plus Jakarta Sans` + `Cairo` typography.
- **Events Calendar & RSVP Registration**:
  - Toggle between **List View** and **Monthly Calendar View**.
  - Filter events by tech track (`Web`, `Android`, `AI`, `Cloud`, `Flutter`) or status (`Upcoming`, `Past`).
  - Full event detail drawer with speaker lineup, session agenda, live seat capacity counter, duplicate-email guard, and instant confirmation pass.
- **Speakers, Organizers & Team Directory**: Searchable directory across Chapter Leads, Core Organizers, and Guest Speakers with direct GitHub and LinkedIn links.
- **Tech Tracks & Learning Resources Library**: Curated Google-ecosystem tracks with filterable codelabs, videos, and decks plus local bookmark/completion progress tracking.
- **Community Updates & Announcements**: Editorial feed of chapter news, DevFest recaps, and call-for-speakers notices.
- **Organizer Dashboard**:
  - Protected by server-verified `scrypt` passcode authentication (`Authorization: Bearer` tokens kept in memory).
  - Supports `ORGANIZER_PASSCODE` via environment variables or a one-time first-run organizer claim flow out of the box.
  - Create, edit, and delete events; publish or remove community posts; inspect attendee rosters and export formula-safe CSV sheets.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons
- **Backend**: Express 4, Node.js (`tsx`), persistent server-side JSON store
- **Build & Tooling**: Vite 8, TypeScript 7

---

## Getting Started

### 1. Clone & Install

```bash
git clone https://github.com/<your-org>/gdg-damanhour.git
cd gdg-damanhour
npm install
```

### 2. Environment Variables (Optional)

Copy `.env.example` to `.env` if you want to pre-configure a fixed organizer passcode:

```bash
cp .env.example .env
```

| Variable | Description | Default |
| :--- | :--- | :--- |
| `ORGANIZER_PASSCODE` | Optional fixed passcode for Organizer Dashboard login. If omitted, you can claim an organizer passcode directly in the UI on first run. | *(First-run UI setup)* |
| `PORT` | Server port | `3000` |

### 3. Run Locally

```bash
npm run dev
```

The app runs on `http://localhost:3000`.

### 4. Build for Production

```bash
npm run build
npm start
```

---

## API Overview

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bootstrap` | Public | Returns events, directory, tracks, and community posts |
| `POST` | `/api/rsvps` | Public | Registers an attendee for an event and returns a pass code |
| `GET` | `/api/auth/status` | Public | Checks organizer passcode setup/env state |
| `POST` | `/api/auth/claim` | Public (1-time) | Claims initial organizer passcode when `ORGANIZER_PASSCODE` is unset |
| `POST` | `/api/auth/login` | Public | Exchanges valid passcode for a bearer session token |
| `POST/PUT/DELETE` | `/api/events` | Organizer | Create, update, or remove events |
| `POST/DELETE` | `/api/posts` | Organizer | Publish or remove community announcements |
| `GET` | `/api/rsvps` | Organizer | Fetch attendee roster or download sanitized CSV |

---

## Contributing

Contributions from GDG Damanhour members and open-source developers are welcome! Please read [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## License

Released under the [MIT License](LICENSE).
