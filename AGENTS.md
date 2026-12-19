# AGENTS.md

Guidance for AI coding agents and contributors working on `sigra-client`.

## 1. Project overview

`sigra-client` is the web frontend of **SIGRA**, an ITSM (IT service management) application for tracking support tickets that are created from incoming emails. Users can:

- view and filter tickets on a dashboard
- open a ticket's detail page ("fiche ticket"): email thread, internal comments, attachments, AI chatbot
- assign, reassign, transfer, reject or close tickets
- view reports (SLA, escalations, weekly volume, etc.)
- manage teams and reference data (applications, service classes, external entities, public holidays)

The UI text is in **French**. Keep new labels, messages and comments in French to match.

> _Placeholder: business context, target users, and links to specs or the thesis document._

### Tech stack

| Area | Choice |
| --- | --- |
| Framework | React 19 + TypeScript (strict) |
| Build tool | Vite 8 |
| Styling | Tailwind CSS v4 (`src/index.css`), `tw-animate-css` |
| UI components | shadcn/ui, style `base-lyra`, built on `@base-ui/react` (not Radix) |
| Icons | `lucide-react` |
| Routing | `react-router-dom` v7 (`BrowserRouter`, defined in `src/App.tsx`) |
| Charts | `recharts` via `src/components/ui/chart.tsx` |
| Rich text | Tiptap (`@tiptap/react`, starter kit) for the email reply composer |
| Real-time | `@microsoft/signalr` (notifications hub, `src/hooks/useNotifications.ts`) |
| Markdown | `react-markdown` (chatbot answers) |

### Backend

The app talks to a separate ASP.NET backend. API base URLs come from environment variables:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | REST API base, e.g. `http://localhost:5207/api` |
| `VITE_HUB_URL` | SignalR notifications hub |
| `VITE_MOCK_USER_EMAIL` | Dev-only identity sent as the `X-Mock-User` header (see Security) |

### Directory layout

```
src/
  App.tsx              Routes and role-based route guards
  main.tsx             Entry point
  index.css            Tailwind v4 theme tokens and global styles
  components/
    ui/                shadcn/ui primitives (generated, see "Code style")
    auth/              ProtectedRoute, Forbidden/Unauthorized pages
    itsm/              Feature components (TopBar, TicketFilter, ...)
      fiche-ticket/    Ticket detail: header, sidebar, email thread, reply composer, chatbot...
      reports/         Report widgets
      notifications/
  pages/               Route-level components (dashboard/, itsm/)
  services/            API clients, one per domain (*.service.ts); *.mock.ts = mock data
  context/             AuthContext (current user, role)
  hooks/               useAuth, useNotifications
  types/               Shared TypeScript types (API DTOs and view models)
  data/                Static mock data
  lib/utils.ts         `cn()` helper
  router/AppRouter.jsx Legacy JSX router, not used by App.tsx
```

### Roles

Routes are guarded in `src/App.tsx` with `ProtectedRoute requiredRoles={[...]}`. Known roles: `Administrateur`, `Technicien`, `Consultant`.

## 2. Build and test commands

Run all commands from the project root. The package manager is **npm** (`package-lock.json` is committed).

```bash
npm install          # install dependencies
npm run dev          # start the Vite dev server (http://localhost:5173)
npm run build        # type-check (tsc -b) then production build into dist/
npm run preview      # serve the production build locally
npm run typecheck    # tsc --noEmit
npm run lint         # ESLint
npm run format       # Prettier on all .ts/.tsx files
```

Adding a shadcn/ui component:

```bash
npx shadcn@latest add <component>
```

The backend must be running at `VITE_API_URL` for pages to load data. Without it, most pages show a load error.

> _Placeholder: how to start the backend locally, seed data, and deployment/CI steps._

## 3. Code style guidelines

### Formatting (Prettier, `.prettierrc`)

- No semicolons, double quotes, 2-space indent, trailing commas `es5`, 80-char print width, LF line endings.
- `prettier-plugin-tailwindcss` sorts Tailwind classes, including inside `cn()` and `cva()`.
- Some older files (e.g. `App.tsx`, `ticket.service.ts`, `AuthContext.tsx`) still use semicolons and single quotes. Don't reformat unrelated files in a feature change. Follow Prettier in new and touched code.

### Linting (ESLint, `eslint.config.js`)

- `@eslint/js` recommended, `typescript-eslint` recommended, `react-hooks` recommended, `react-refresh` (Vite).
- shadcn files that export variants (e.g. `buttonVariants`, `toggleVariants`) trigger `react-refresh/only-export-components`. This is expected for generated files.

### TypeScript

- `strict`, `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly`.
- Use `import type { ... }` for type-only imports (required by `verbatimModuleSyntax`).
- No `enum` or parameter properties (`erasableSyntaxOnly`). Use union types or `as const` objects.
- Import from `src` with the `@/` alias (`@/components/ui/button`).
- Write new code in `.ts`/`.tsx`. The few `.jsx` files are legacy.

### React and components

- Function components and hooks only.
- Pages live in `src/pages`. Reusable feature UI lives in `src/components/itsm/<feature>`.
- Use the existing shadcn/ui primitives in `src/components/ui` before writing custom markup. These are **Base UI** components: compose triggers with the `render` prop (`<TooltipTrigger render={<Button />} />`), not Radix's `asChild`.
- After `shadcn add`, check that generated files import `cn` from `@/lib/utils`. The CLI may generate `import { cn } from "cn"`.
- Use theme tokens (`bg-background`, `text-muted-foreground`, `border`, ...) instead of hard-coded colors. The design uses square corners (`rounded-none`) and small text (`text-xs` / `text-sm`).
- Map API DTOs (`types/ticket.ts`) to view models (`types/fiche-ticket.ts`) in the page, as `FicheTicket.tsx` does, instead of passing raw DTOs deep into components.

### Services (API layer)

- One object per domain in `src/services/<domain>.service.ts`. Every call uses `fetch` with `credentials: "include"` and the shared `buildHeaders()` (adds `X-Mock-User` when configured).
- When `!response.ok`, throw an `Error` with an UPPER_SNAKE_CASE code (e.g. `TICKET_FETCH_FAILED`). The UI shows or handles these codes.
- For `multipart/form-data` uploads, **don't** set `Content-Type`. Let the browser add the boundary. See `ticketService.replyToTicket`.

### Git

- Short, imperative commit messages in English (e.g. `Add support of 5 doc at once during ingestion`).

> _Placeholder: branch naming, PR and review process._

## 4. Testing instructions

**There is no automated test suite yet.** No test runner (Vitest/Jest) is installed, and the repo has no `*.test.*` / `*.spec.*` files.

Until one exists, check every change with:

1. `npm run typecheck`: must pass with no errors.
2. `npm run lint`: no new errors in the files you touched.
3. `npm run build`: must succeed.
4. Manual check in the browser with `npm run dev` and the backend running. Exercise the affected page with each relevant role (`Administrateur`, `Technicien`, `Consultant`), switching identity via `VITE_MOCK_USER_EMAIL`.
5. Optional: the Playwright MCP server (`.mcp.json`) can drive the running app for UI checks. Its artifacts go to `.playwright-mcp/` and should not be committed.

> _Placeholder: chosen test framework (e.g. Vitest + React Testing Library), test file conventions, coverage targets, E2E setup, CI test job._

## 5. Security considerations

- **Authentication**: the production backend authenticates users with **Kerberos / Windows integrated auth**. The frontend stores no tokens: it relies on the browser sending credentials (`credentials: "include"`) and calls `GET /Authentication/profile` on load (`AuthContext`).
- **`X-Mock-User` impersonation header**: when `VITE_MOCK_USER_EMAIL` is set, every request sends `X-Mock-User`, which lets the backend impersonate that user. This is for development only.
  - ⚠️ `.env.production` currently sets `VITE_MOCK_USER_EMAIL`, so production builds send the header. Remove it from production configs before deployment, and make sure the backend ignores this header outside development.
- **Committed env files**: `.env.development` and `.env.production` are tracked in git. Everything prefixed `VITE_` is inlined into the public JS bundle. **Never put secrets (API keys, passwords, tokens) in `VITE_*` variables or in committed `.env` files.** Use `.env.*.local` (git-ignored) for local overrides.
- **Authorization is enforced by the backend.** `ProtectedRoute` and role checks in components (e.g. `isAdmin` in `FicheTicket.tsx`) only hide UI. Every protected action must also be checked server-side.
- **Untrusted content**: email bodies, subjects, attachment names and chatbot answers come from external senders or from an LLM.
  - Render them as text (React escapes by default) or through `react-markdown` without `rehype-raw`.
  - Don't use `dangerouslySetInnerHTML` for such content. The only current use is the shadcn chart style tag.
  - Escape user content before building HTML strings, as the reply composer does for quoted messages.
  - Links are only safe with `http(s)`, `mailto` or `tel` schemes.
- **Attachments**: the reply composer limits uploads to 10 MB per file and 25 MB in total on the client. The backend must enforce its own size and type limits and scan uploads.
- **localStorage**: used for the theme and, in `team.service.ts`, as a fallback store for users when `VITE_API_URL` is not set. Never store credentials or sensitive personal data there.
- **Dependencies**: run `npm audit` and fix vulnerabilities as part of regular dependency updates.

> _Placeholder: CSP/HTTP security headers, CORS policy, data-protection (GDPR) requirements, vulnerability reporting contact._
