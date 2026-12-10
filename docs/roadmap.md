# Roadmap

Read this first when you start on a new machine or a new session.

## Where we are

Last updated: 10 December 2026.

P1 (setup) and P2 (auth and shell) are done on mock data. **P4 pilot 1, Unit of Measurement, is
done on real data** from the test server, through the dev sign-in bridge (see below). The
master-data kit (P3 item 1) was built for it.

What works today:

- Login with "Remember me", server messages on the right field, remaining attempts before lock.
- Optional 4-digit site-code step (shown when `LoginOptions.SecretLoginEnabled` is true).
- Forced password change, voluntary change, forgot password (email link) and reset password.
- Session boot: `Me` → `Menu` + `GetUserScopes` → business unit. No token is stored in JavaScript.
- A 401 anywhere ends the session and returns to the same screen after sign-in.
- Keep-alive every 10 minutes while the user is active; sign-out.
- Business-unit switcher in the top bar (kept for the browser session, clears cached data, reloads
  the menu).
- Sidebar menu from `/Account/Menu`, Remix icon names mapped to Hugeicons.
- Screens outside the user's menu show Access Denied; menu screens not built yet show
  "coming soon".
- Dashboard built from the menu, profile page (photo, account, theme, language, password).
- Light and dark, English and Bangla, desktop and phone.
- **Unit of Measurement** (`/SystemSetup/UnitOfMeasurement/Index`): client-side list, 3 stat cards
  (Total and Inactive set the status filter), search, status filter, sortable columns, page sizes
  10/25/50/100/All, create/edit modal (code upper-cased, live duplicate hint, locked after create),
  status by re-posting `EditUOM` with `IsActive` flipped, Excel export
  (`UnitOfMeasurement_YYYYMMDD.xlsx`, all filtered rows). Actions follow the menu flags.

Checks: `pnpm check` (types, lint, 137 unit tests) passes. The UOM smoke test
(`e2e/smoke/uom.spec.ts`) passes against the real server. The 6 auth smoke tests
(`e2e/smoke/auth.spec.ts`) pass on the session server. They time out on the full-page loader when
run in parallel on the original PC, so `playwright.config.ts` uses `workers: 1`; try more workers
on a faster machine. `pnpm build` was not run yet: run it on the next machine.

## What is real and what is mocked

`VITE_MOCKS` decides this. The committed default in `.env` is `session`; put
`VITE_MOCKS=proposed` in `.env.local` to read real data. (`.env.development` was renamed to
`.env` on 10 December 2026, because Vite ranks `.env.development` above `.env.local` and the
override never took effect.)

In `proposed` mode:

| Data                                       | Source today                            | Why                              |
| ------------------------------------------ | --------------------------------------- | -------------------------------- |
| Login, Me, Menu, logout, antiforgery token | Mock (MSW in the browser)               | Not on the test server yet (B-2) |
| Business units (`GetUserScopes`)           | **Real** in `proposed` mode             | Real cookie from the bridge      |
| Unit of Measurement (all calls)            | **Real** in `proposed` mode             |                                  |
| Forgot/reset password, LoginOptions        | Mock                                    | Not on the test server yet (B-3) |
| Change password, keep-alive, site code     | Mock                                    | They need a real session         |
| "Server online" dot on the login page      | **Real** (`/health` on the test server) |                                  |
| Everything else (future screens)           | Real, through the proxy                 | MSW lets unknown calls pass      |

Mock users and menus are in `src/mocks/data.ts`, handlers in `src/mocks/auth-handlers.ts`.

### Signing in on real data (dev sign-in bridge)

Until B-2 ships, the app's own login is still mocked. To read real data:

1. `.env.local`: `VITE_MOCKS=proposed`, plus `E2E_USER` and `E2E_PASSWORD` (your test account,
   never committed). Restart `pnpm dev`.
2. Open http://localhost:5173/__legacy/Account/Login and sign in with the real account. The page
   is unstyled (its assets are not proxied); that is fine. The server sets the real auth cookie
   on localhost and redirects to `/Home/Index`.
3. Open http://localhost:5173/Account/Login and sign in as `admin` / `Admin@123` (mock login).
   The top bar now shows the real business unit (Prince Bazar Limited) and screens read real data.

The bridge needed one fix: the legacy form posts to `/`, which the proxy did not forward. A
`POST /` rule in `vite.config.ts` sends it to the server.

Careful: the account locks after 3 wrong passwords. The test password contains `#` and `# Roadmap

Read this first when you start on a new machine or a new session.

## Where we are

Last updated: 10 December 2026.

P1 (setup) and P2 (auth and shell) are done on mock data. **P4 pilot 1, Unit of Measurement, is
done on real data** from the test server, through the dev sign-in bridge (see below). The
master-data kit (P3 item 1) was built for it.

What works today:

- Login with "Remember me", server messages on the right field, remaining attempts before lock.
- Optional 4-digit site-code step (shown when `LoginOptions.SecretLoginEnabled` is true).
- Forced password change, voluntary change, forgot password (email link) and reset password.
- Session boot: `Me` → `Menu` + `GetUserScopes` → business unit. No token is stored in JavaScript.
- A 401 anywhere ends the session and returns to the same screen after sign-in.
- Keep-alive every 10 minutes while the user is active; sign-out.
- Business-unit switcher in the top bar (kept for the browser session, clears cached data, reloads
  the menu).
- Sidebar menu from `/Account/Menu`, Remix icon names mapped to Hugeicons.
- Screens outside the user's menu show Access Denied; menu screens not built yet show
  "coming soon".
- Dashboard built from the menu, profile page (photo, account, theme, language, password).
- Light and dark, English and Bangla, desktop and phone.
- **Unit of Measurement** (`/SystemSetup/UnitOfMeasurement/Index`): client-side list, 3 stat cards
  (Total and Inactive set the status filter), search, status filter, sortable columns, page sizes
  10/25/50/100/All, create/edit modal (code upper-cased, live duplicate hint, locked after create),
  status by re-posting `EditUOM` with `IsActive` flipped, Excel export
  (`UnitOfMeasurement_YYYYMMDD.xlsx`, all filtered rows). Actions follow the menu flags.

Checks: `pnpm check` (types, lint, 137 unit tests) passes. The UOM smoke test
(`e2e/smoke/uom.spec.ts`) passes against the real server. Still to re-run on the next machine:
`pnpm build` and the 6 auth smoke tests (`e2e/smoke/auth.spec.ts`) with the new two-server
Playwright config.

## What is real and what is mocked

`VITE_MOCKS` decides this. The committed default in `.env` is `session`; put
`VITE_MOCKS=proposed` in `.env.local` to read real data. (`.env.development` was renamed to
`.env` on 10 December 2026, because Vite ranks `.env.development` above `.env.local` and the
override never took effect.)

In `proposed` mode:

| Data                                       | Source today                            | Why                              |
| ------------------------------------------ | --------------------------------------- | -------------------------------- |
| Login, Me, Menu, logout, antiforgery token | Mock (MSW in the browser)               | Not on the test server yet (B-2) |
| Business units (`GetUserScopes`)           | **Real** in `proposed` mode             | Real cookie from the bridge      |
| Unit of Measurement (all calls)            | **Real** in `proposed` mode             |                                  |
| Forgot/reset password, LoginOptions        | Mock                                    | Not on the test server yet (B-3) |
| Change password, keep-alive, site code     | Mock                                    | They need a real session         |
| "Server online" dot on the login page      | **Real** (`/health` on the test server) |                                  |
| Everything else (future screens)           | Real, through the proxy                 | MSW lets unknown calls pass      |

Mock users and menus are in `src/mocks/data.ts`, handlers in `src/mocks/auth-handlers.ts`.

;
dotenv and shell `source` both mangle it, so the smoke test reads `.env.local` literally.

### Browser tests

`pnpm test:e2e` starts two dev servers of its own: port 5180 with `VITE_MOCKS=session` for
`auth.spec.ts` and port 5181 with `VITE_MOCKS=proposed` for `uom.spec.ts` (each with
`--bypass-lock` and its own Vite cache). Your `pnpm dev` on 5173 can keep running.
`uom.spec.ts` is skipped when `E2E_USER`/`E2E_PASSWORD` are missing. Each run creates one UOM
named `ZZT…` and leaves it inactive (there is no delete endpoint).

### Switching to the real server

1. When the backend deploys an endpoint, delete its handler in `src/mocks/auth-handlers.ts`.
2. When B-2 is live, set `VITE_MOCKS=off` in `.env` (or `.env.local` to try it alone).
3. Sign in with a real test account and run through the smoke flows by hand.
4. If B-5 (`SwitchBusinessUnit`) is live, set `switchBusinessUnitOnServer: true` in
   `src/config/app.config.ts`.

Quick check of the test server (anonymous endpoints answer 401 while they are not deployed):

```bash
curl -s -o /dev/null -w "%{http_code}\n" -H "X-Requested-With: XMLHttpRequest" \
  https://test.ovijansolution.com/Account/Antiforgery
```

On 10 December 2026: `/health` 200; `Antiforgery`, `LoginOptions` 401 (not deployed).

## Working on another machine

1. Install Git, Node 24 and pnpm (`corepack enable`, or `npm i -g pnpm`).
2. Clone the repository and run `pnpm install` (this also turns on the pre-commit hook).
3. `pnpm dev` and open http://localhost:5173.
4. Sign in as `admin` / `Admin@123`. Other mock users: `cashier`, `newuser`, `backup`.
5. For browser tests, run `pnpm exec playwright install chromium` once, then `pnpm test:e2e`.

Notes:

- Node must be 22.22 or newer (React Router 8). Node 24 is in `.nvmrc`.
- `.env` holds the test server address and the default mock mode; it is safe to commit.
  Personal overrides go in `.env.local` (ignored by git), which wins over `.env`.
- Playwright needs a browser: `pnpm exec playwright install chromium`. On the original PC there is
  no bundled browser; a temporary config with `channel: 'msedge'` was used instead.
- On the original PC, `pnpm` only works with `C:\Program Files\nodejs` first on PATH, because the
  nvm Node there links into another Windows user's folder. Other machines don't need this.

## Next steps

### P3 — kits

1. Done for UOM: `src/kits/master-data` (`MasterListPage`, `MasterFormModal`, `clientList`,
   `CrudApi`). Only what UOM uses was built: `CrudApi` has `mode: 'client'`, `useList`,
   `useSave`, `useSetStatus`. Department adds `mode: 'server'` (paged `useList` with the list
   query), `useDelete` and server stats; add `useOne` when a screen needs get-by-id.
2. `src/kits/lookups`: a `useOptions` hook and `LookupSelect` with `dependsOn` for cascades
   (Department → Category → Sub → Minor; Branch → Warehouse).
3. Export: `downloadXlsx` in `@/shared/utils` (write-excel-file, loaded on demand) and the kit's
   Export button are done for client lists. Server lists still need the `pageSize = TotalCount`
   call.
4. Attachments upload step after save, with its own error and retry.

### P4 — first screens

Pilot 1, Unit of Measurement, is done (`docs/prompts/01-unit-of-measurement.md`).

**Next: Pilot 2, Department** (server-paged, delete, stats). Write
`docs/prompts/02-department.md` from the template. Follow the recipe in
`docs/conventions.md` and the feature shape in the README.

### Open items

- Backend requests B-2, B-3, B-4, B-6 (see `docs/backend-requests.md`).
- Profile photo is stored on the device until the backend adds B-20.
- The owner decides per-business-unit permissions before P6.

## Phases

| Phase             | Scope                                                                                                                                                  | Status                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| P0 Kickoff        | Decisions written down, backend requests, test accounts                                                                                                | Decisions and requests written; test accounts still needed |
| P1 Setup          | Vite, React 19, TypeScript, lint, tests, theme and styles from the all-in-one ERP, i18n, HTTP layer, dev proxy, MSW                                    | Done                                                       |
| P2 Auth and shell | Login (+ site code), forced change, forgot/reset, session boot, menu → sidebar, business-unit switcher, permission gate, keep-alive, sign-out, profile | Done on mocks; re-test on the real server when B-2 is live |
| P3 Kits           | Master-data kit on `CrudApi`, lookups with `dependsOn`, export, attachments step                                                                       | Master-data kit and export started (client mode)           |
| P4 Simple masters | UOM, Department (pilots), then VAT, Category, Sub/Minor Category, Location Group, Location, Supplier/Customer Group                                    |                                                            |
| P5 Profiles       | Supplier, Customer, Item, Metal Profile, Wallet                                                                                                        |                                                            |
| P6 Users and POS  | User + Access Scope, User Role matrix, POS Counter, Counter Message, User Activity, Business Configuration, Database Backup                            | Owner decides per-unit permissions first                   |
| P7 Go-live        | Backend security items, same-origin production hosting                                                                                                 |                                                            |

## What the shared kit already has

Copied from the all-in-one ERP and adapted (Hugeicons, antd 6): app shell (sidebar, top bar,
command palette, theme panel, profile menu, business-unit switcher), login layout, page templates
(list, form, details, wizard, section tabs), data table with column picker, fields, filters, form
modal, drawer, confirm, upload, status tags, stat cards, charts, result pages and hooks
(`useListState`, `useDisclosure`, `useUnsavedGuard`, `useHotkey`).

## References

- Backend guide: `RetailErp-React-Frontend-Guide.pdf` (not in the repo, 21 MB). Keep a copy next
  to the project on each machine.
- Architecture and start plan: https://claude.ai/artifact/6zHuUvT7rbQcYBT8N4vdaB
