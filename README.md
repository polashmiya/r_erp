# Retail ERP — web

The React frontend for RetailErp. It talks to the backend only through the endpoints in the
**RetailErp React Frontend Guide** (the contract), so the backend can be replaced later without
changing screens.

The look and feel (colours, Onest + Hind Siliguri fonts, spacing, shell, login, page templates)
comes from the all-in-one ERP. It was copied in once and is owned here now.

## Stack

React 19 · TypeScript · Vite 8 · antd 6 · Hugeicons · React Router 8 · TanStack Query 5 ·
Zustand · axios · i18next (English + বাংলা) · dayjs · MSW 3 · Vitest · Playwright

## Getting started

```bash
nvm use            # Node 24 (React Router 8 needs Node 22.22 or newer)
pnpm install
pnpm dev           # http://localhost:5173
```

Sign in with a mock user (password `Admin@123` for all):

| Login     | What it shows                                    |
| --------- | ------------------------------------------------ |
| `admin`   | Full System Setup menu, three business units     |
| `cashier` | A few read-only screens, one business unit       |
| `newuser` | Forced password change on first sign-in          |
| `backup`  | Backup operator: only the Database Backup screen |

A wrong password counts down the remaining attempts, as the server does.

## Scripts

| Command         | What it does                                                           |
| --------------- | ---------------------------------------------------------------------- |
| `pnpm dev`      | Dev server with the API proxy and mocks                                |
| `pnpm build`    | Type check, then production build into `dist/`                         |
| `pnpm preview`  | Serve the production build                                             |
| `pnpm check`    | Type check, lint and unit tests                                        |
| `pnpm test`     | Unit tests (Vitest)                                                    |
| `pnpm test:e2e` | Browser smoke tests (run `pnpm exec playwright install chromium` once) |
| `pnpm format`   | Prettier                                                               |

A pre-commit hook runs ESLint and Prettier on staged files.

## Backend, proxy and mocks

The browser only ever talks to `localhost:5173`, so cookies and the antiforgery token work exactly
as they will in production.

- `.env` sets `API_PROXY_TARGET` (today `https://test.ovijansolution.com`) and the default
  `VITE_MOCKS`. Put personal overrides in `.env.local`; it wins over `.env`.
- A page load (`GET` that accepts HTML) gets the app. Every other request to a backend path is
  forwarded to `API_PROXY_TARGET`. Production uses the same rule on the front web server.
- `VITE_MOCKS` decides what MSW answers in the browser:
  - `session` (default): the whole sign-in session is mocked (login, me, menu, business units,
    keep-alive, password change). Use this until the backend ships the JSON auth endpoints (B-2).
  - `proposed`: only the endpoints the backend has not built yet are mocked; the rest go to the
    real server.
  - `off`: everything goes to the real server.
- Dev sign-in bridge: open `/__legacy/Account/Login` to sign in on the old Razor page through the
  proxy. The real auth cookie is then set on localhost, and `proposed` mode reads real data with it.

Delete each mock handler in `src/mocks/auth-handlers.ts` the day its real endpoint goes live.

## Folders

```
src/
├─ main.tsx          starts mocks (dev), i18n, then the app
├─ app/              wiring only: router, shell layout, feature gate, menu mapping, all i18n
├─ config/           env.ts, app.config.ts (timeouts, sizes, flags), paths.ts (auth/home URLs)
├─ shared/           no business meaning, reused everywhere
│  ├─ api/           http.ts (cookies, headers, antiforgery, 401), unwrap, errors, query client
│  ├─ session/       who is signed in, the menu, permission flags, business units, useBu()
│  ├─ ui/            the component kit: shell, auth, page templates, table, fields, icons…
│  ├─ theme/         design tokens → antd theme + CSS variables, light/dark, presets
│  ├─ styles/        global CSS that antd tokens can't express
│  ├─ i18n/          i18next setup and the shared English/Bangla texts
│  ├─ hooks/         useListState, useDisclosure, useUnsavedGuard, useHotkey…
│  └─ utils/         format, menu helpers, download, lazyPage
├─ kits/             reusable screen kits on top of shared/ (master-data: list page, form modal)
├─ modules/          the business, one folder per module
│  ├─ auth/          login (+ site code), change/forgot/reset password, session, keep-alive
│  ├─ dashboard/
│  └─ profile/       my profile: photo, account, theme, language, password
├─ mocks/            MSW handlers and mock data
└─ test/             test setup and project-wide tests
```

Imports only point down: `app → modules → kits → shared → config`. `shared/` never imports from `app/`
or `modules/` (ESLint blocks it). Use the `@/` alias instead of `../../`.

## Adding a screen

Each feature folder has the same files:

```
src/modules/system-setup/unit-of-measurement/
├─ constants.ts   UOM_LOCATION (the legacy URL from the guide) and UOM_API (each URL once)
├─ types.ts       DTOs copied from the guide with the exact PascalCase names
├─ api.ts         TanStack Query hooks; send accountId/businessUnitId from useBu()
├─ i18n.ts        { en: {…}, bn: {…} } — add it to src/app/i18n.ts
├─ routes.tsx     path = the legacy URL, handle: { feature: UOM_LOCATION }
├─ pages/         one component per route
└─ components/    only what the shared kit can't do
```

The `handle.feature` on a route makes the shell check the menu flags; a screen outside the user's
menu shows Access Denied. Inside a page, `usePermission(location)` gives `{ view, create, edit,
delete }` for hiding buttons.

Two tests guard the rules: every English key has a Bangla key, and no API URL is declared in two
features.

## More

- [docs/workflow.md](docs/workflow.md) — how we build one feature at a time, daily start, git
- [docs/prompts/](docs/prompts/) — one task prompt per feature, plus a template
- [docs/decisions.md](docs/decisions.md) — what was decided and why
- [docs/conventions.md](docs/conventions.md) — how code is written here
- [docs/roadmap.md](docs/roadmap.md) — phases and where we are
- [docs/backend-requests.md](docs/backend-requests.md) — what we need from the backend team
- The guide PDF: `D:\personal\RetailErp-React-Frontend-Guide.pdf`
