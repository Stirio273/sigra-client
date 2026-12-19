# SIGRA — Frontend

> Web client for **SIGRA**, a ticketing platform that turns a support team's mailbox into a structured, traceable workflow: tickets created automatically from emails, SLA tracking in business hours, automated weekly reporting and an AI assistant that suggests solutions.

![React](https://img.shields.io/badge/React_19-TypeScript-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite_8-build-646CFF?logo=vite)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-styling-06B6D4?logo=tailwindcss)
![SignalR](https://img.shields.io/badge/SignalR-real--time-512BD4?logo=dotnet)
![Status](https://img.shields.io/badge/status-MVP_delivered-brightgreen)

This repository contains the **single-page application** only. The REST API (ASP.NET Core, PostgreSQL + pgvector) lives in a separate repository: `TODO: link to backend repo`.

---

## Table of contents

- [Overview](#overview)
- [Views](#views)
- [Role-based interface](#role-based-interface)
- [Tech stack](#tech-stack)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [Available scripts](#available-scripts)
- [Project structure](#project-structure)
- [Authentication](#authentication)
- [Roadmap](#roadmap)
- [Author](#author)

---

## Overview

Support teams often track requests through a shared mailbox, spreadsheets and hand-made weekly slides. SIGRA replaces that workflow with one shared tool. The frontend gives each team member:

- a **dashboard** of their own tickets, with a one-click switch to the whole team's queue;
- a **ticket page** that gathers the email thread, attachments, internal comments, activity log and every available action;
- **real-time notifications** pushed over SignalR (new ticket, SLA at 80%, rejection proposal, reassignment…);
- **automated reporting** with charts and exports, with no manual spreadsheet work;
- an **AI assistant** that suggests solutions for a ticket and shows its sources.

The interface is in French and targets desktop and laptop screens.

---

## Views

| # | View | Purpose | Access |
|---|------|---------|--------|
| V1 | **Dashboard** | Ticket list with filters (status, application, priority, assignee, creation date). Technicians see their own tickets by default and switch to the global view in one click. | All roles |
| V2 | **Ticket page** | All fields on one page: chronological email thread, attachments, internal comments (rich-text editor) shown separately, activity log. Actions: change status, reassign (reason required), propose rejection (justification required), escalate. | All roles (read-only for Viewer) |
| V3 | **History** | Search over closed and rejected tickets by keyword, date, technician, application and priority. Read-only. | All roles |
| V4 | **Reporting** | Weekly indicators: tickets per week, SLA compliance (filterable by service class), average handling time, breakdown by application, escalated and rejected counts, week N vs N-1 trend. PDF export. | All roles |
| V5 | **Settings** | One page with tabs: applications and their service class, SLA per service class, public holidays. | Administrator |
| V6 | **User management** | Assign roles to users. | Administrator |
| V7 | **Notifications** | Notification centre sorted by date, unread badge updated in real time, click-through to the ticket, manual "mark as read". | All roles |

Other UI choices:

- A ticket pending rejection shows a **banner below the header** instead of opening a separate view.
- Priority, SLA and handling time are **computed by the backend** and displayed read-only.
- The ticket-list export (Excel/CSV) applies the **date filter only**.

---

## Role-based interface

The UI only shows the actions the current user is allowed to perform. The API still enforces permissions on every request.

| Action | Technician | Administrator | Viewer |
|--------|:---:|:---:|:---:|
| See own assigned tickets | ✅ | ✅ | |
| See all tickets | ✅ | ✅ | ✅ (read-only) |
| Change status, reassign, escalate | ✅ | ✅ | |
| Propose a rejection | ✅ | ✅ | |
| Approve / refuse a rejection | | ✅ | |
| History, reports, exports | ✅ | ✅ | ✅ |
| Settings and user management | | ✅ | |

---

## Tech stack

| Concern | Choice |
|---------|--------|
| Framework | [React 19](https://react.dev) + [TypeScript 6](https://www.typescriptlang.org) |
| Build tool | [Vite 8](https://vite.dev) |
| Routing | [React Router 7](https://reactrouter.com) |
| HTTP client | [Axios](https://axios-http.com) |
| Real-time | [@microsoft/signalr](https://www.npmjs.com/package/@microsoft/signalr) |
| Styling | [Tailwind CSS 4](https://tailwindcss.com), `tw-animate-css`, Inter variable font |
| UI components | [shadcn/ui](https://ui.shadcn.com) on top of [Base UI](https://base-ui.com), `class-variance-authority`, `clsx`, `tailwind-merge` |
| Icons | [Lucide](https://lucide.dev) |
| Charts | [Recharts](https://recharts.org) |
| Rich-text editor | [Tiptap 3](https://tiptap.dev) (starter kit, placeholder, text alignment) |
| Markdown rendering | [react-markdown](https://github.com/remarkjs/react-markdown) (AI assistant answers) |
| Code quality | ESLint (react-hooks, react-refresh), Prettier with the Tailwind plugin |

---

## Getting started

### Prerequisites

- Node.js 22 LTS or later
- A running instance of the SIGRA API

### Install and run

```bash
git clone TODO: repo-url
cd sigra-client
npm install
cp .env.example .env.local   # then set the API URL
npm run dev
```

The app is served at `http://localhost:5173` by default.

---

## Environment variables

Vite only exposes variables prefixed with `VITE_`. Never put secrets in them: they end up in the browser bundle.

| Variable | Description | Example |
|----------|-------------|---------|
| `VITE_API_BASE_URL` | Base URL of the SIGRA API (`TODO: check the real name`) | `https://localhost:5001/api` |
| `TODO` | SignalR hub URL, if configured separately | `https://localhost:5001/hubs/notifications` |

---

## Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check the project (`tsc -b`) and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run typecheck` | Type-check without emitting files |
| `npm run lint` | Run ESLint |
| `npm run format` | Format `.ts` / `.tsx` files with Prettier |

---

## Project structure

```text
src/
├── assets/            # Static assets
├── components/
│   ├── auth/          # Authentication and role-based guards
│   ├── itsm/          # Ticketing feature components
│   │   ├── fiche-ticket/    # Ticket page: thread, comments, activity log, actions
│   │   ├── notifications/   # Notification centre and unread badge
│   │   └── reports/         # Report charts and indicators
│   └── ui/            # Shared UI primitives (shadcn/ui)
├── context/           # React context providers (current user, notifications…)
├── data/              # Static data and constants
├── hooks/             # Custom React hooks
├── lib/               # Utilities (e.g. class-name helper)
├── pages/             # Route-level views
│   ├── dashboard/     # V1 Dashboard
│   └── itsm/
│       ├── outils/    # Tools pages
│       └── reports/   # V4 Reporting
├── router/            # Route definitions
├── services/          # API calls (Axios) and SignalR connection
└── types/             # Shared TypeScript types
```

---

## Authentication

SIGRA uses **single sign-on through the company directory (Kerberos / Negotiate)**. The browser negotiates authentication with the API, so the frontend has no login form. Requests are sent with credentials:

```ts
import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
});
```

In development, the browser must trust the API host for integrated authentication, and the API must allow the frontend origin with credentials (CORS).

---

## Roadmap

- [ ] Show elapsed time and an SLA indicator in the dashboard list
- [ ] Compose email replies from the ticket page
- [ ] On-demand report generation from the Reporting view
- [ ] Component and end-to-end tests (e.g. Vitest, Playwright)
- [ ] Docker image for the static build
- [ ] CI pipeline (build, lint, typecheck, tests)

---

## Author

**Tsiory** — full-stack developer (.NET / React)

`TODO: LinkedIn · email · portfolio link`

> All screenshots and sample data in this repository are fictitious.

## License

`TODO: choose a license (e.g. MIT)`
