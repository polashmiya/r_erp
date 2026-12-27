# Roadmap

Read this first when you start on a new machine or a new session.

## Where we are

Last updated: 27 December 2026.

**Every System Setup screen is built (P3 to P6)** and reads and writes the real test server, one
commit per screen on branch `new-development-27`. Sign-in, `Me` and `Menu` are still mocked, because
the backend has not deployed them (B-2, B-3). What is left is P7, and most of it is backend work.

**B-2 is written in the backend** (branch `retail-erp-web` in `RetailErp`, not deployed on 27
December 2026): `Antiforgery`, `LoginApi`, `Me`, `Menu`, `LogoutApi`. Against a local backend the
app's own sign-in is real (see "Running against a local backend").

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
- Screens outside the user's menu show Access Denied. Form and details pages follow the permission
  of their list screen.
- Dashboard built from the menu, profile page (photo, account, theme, language, password).
- Light and dark, English and Bangla, desktop and phone.
- The screens in the table below. They share one look, set by **Unit of Measurement**
  (`/SystemSetup/UnitOfMeasurement/Index`): client-side list with SL, name (initials tile), code
  chip, decimal quantity, description, item count, create date, created by, updated, status, then
  edit and a status switch (a `RowAction` with `checked` renders as a small antd Switch; on phones
  it stays a menu item). Status and actions stay pinned on the right. All columns show by default (owner's choice).
  Search (code, name, description), view filter (no quantity filter, owner's choice), sortable
  columns, 25 rows by default, create/edit modal (two columns, code upper-cased, live
  duplicate hint, locked after create), status by re-posting `EditUOM` with `IsActive` flipped,
  Excel export (`UnitOfMeasurement_YYYYMMDD.xlsx`, all filtered rows). Actions follow the menu
  flags. No stat cards, no row menu and no bulk select (owner's choice, 10 December 2026).

### Screens

| Group              | Screens                                                                                                         |
| ------------------ | --------------------------------------------------------------------------------------------------------------- |
| User Management    | User (access scope, lock), User Role (permission matrix, assign users), User Activity (log, details, summary)   |
| Organization       | Location Group, Location, Business Configuration (read-only), Database Backup                                   |
| Item Configuration | Department, Category, Sub Category, Minor Category, Unit of Measurement, VAT Setup, Metal Profile, Item Profile |
| Partners           | Supplier Group, Customer Group, Supplier Profile, Customer Profile (both with files)                            |
| POS                | POS Counter, Counter Message, Wallet                                                                            |

Left out on purpose, because the server or the plan has no place for it yet:

- Saving Business Configuration: the server has only the read endpoint.
- Category images, and the display order and e-commerce switch of a category: not on the server.
- Customer import (`ImportCustomers` with a dry run) and the Payment Ledger button of a supplier
  (it belongs to Accounts): not built.
- The e-commerce part of an item (extra images, counts and its filter): not on the server.
- A full customer or item export: the server returns at most 10,000 rows per call, so a longer list
  must be filtered first.

Not checked on real data: running, cancelling and downloading a database backup (the test account
gets 403), assigning a counter message to a counter, a user who may see only some branches, an item
barcode made by the server, and saving a child item.

## What is real and what is mocked

`VITE_MOCKS` decides this. The committed default in `.env` is `session`; put
`VITE_MOCKS=proposed` in `.env.local` to read real data. (`.env.development` was renamed to
`.env` on 10 December 2026, because Vite ranks `.env.development` above `.env.local` and the
override never took effect.)

In `proposed` mode:

| Data                                   | Source today                            | Why                              |
| -------------------------------------- | --------------------------------------- | -------------------------------- |
| Login                                  | **Real**, through the old Razor login   | Until `LoginApi` is live (B-2)   |
| Me, Menu, logout                       | Mock (MSW in the browser)               | Not on the test server yet (B-2) |
| Antiforgery token                      | **Real**, read from a legacy page       | Writes need the server's token   |
| Business units (`GetUserScopes`)       | **Real**                                | Real cookie from the bridge      |
| Every System Setup screen              | **Real**                                |                                  |
| Forgot/reset password, LoginOptions    | Mock                                    | Not on the test server yet (B-3) |
| Change password, keep-alive, site code | Mock                                    | They need a real session         |
| "Server online" dot on the login page  | **Real** (`/health` on the test server) |                                  |

Mock users and menus are in `src/mocks/data.ts`, handlers in `src/mocks/auth-handlers.ts`.

### Signing in on real data (dev sign-in bridge)

Until B-2 ships, the server has no login endpoint for the app. In `proposed` mode the app's own
login page signs in through the old Razor login instead (`src/mocks/legacy.ts`):

1. `.env.local`: `VITE_MOCKS=proposed`, plus `E2E_USER` and `E2E_PASSWORD` (your test account,
   never committed). Restart `pnpm dev`.
2. Open http://localhost:5173/Account/Login and sign in with the real account. The server sets the
   real auth cookie on localhost, and its messages show on the form.

The name and the menu in the app still come from the mock `admin`. When the real session is missing
or has ended, the login page opens and returns to the same screen after sign-in. Signing out ends
only the mocked session; the real cookie stays until it expires.

A mock user (`backup`, `cashier` with `Admin@123`) works only while a real session is open. Its
password is never sent to the server. The old address `/__legacy/Account/Login` opens the login page.

Careful: the account locks after 3 wrong passwords. The test password contains `#` and `$`;
dotenv and shell `source` both mangle it, so the smoke test reads `.env.local` literally.

### Browser tests

`pnpm test:e2e` starts two dev servers of its own: port 5180 with `VITE_MOCKS=session` for
`auth.spec.ts` and port 5181 with `VITE_MOCKS=proposed` for every other spec (each with
`--bypass-lock` and its own Vite cache). Your `pnpm dev` on 5173 can keep running. Run one spec with
`pnpm exec playwright test wallet.spec --project=mocks-proposed`. The specs on real data are skipped
when `E2E_USER`/`E2E_PASSWORD` are missing.

The test database is a copy of a real shop, so the specs only touch records named `ZZT…`. They delete
them when the API can. Where it cannot, they reuse one record and leave it inactive; only
`uom.spec.ts` leaves a new inactive unit on every run.

Two things to know when you write a spec:

- Requests of the app pass the mock service worker. Block or fake them with
  `page.context().route(…)`; `page.route(…)` does not see them, and a "blocked" write reaches the
  server.
- Wait for the search answer and for the status message before the next click.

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

On 27 December 2026: `/health` 200; `Antiforgery`, `LoginOptions` 401 (not deployed). Until the
`retail-erp-web` backend branch is deployed, `VITE_MOCKS=off` cannot sign in on the test server:
the first call, `Antiforgery`, gets 401.

The browser can reach the test server only through the dev proxy (`API_PROXY_TARGET`). The server
sends no CORS headers, so pointing `VITE_API_ORIGIN` at it fails in the browser.

### Running against a local backend

1. Run the backend (`RetailErp`, branch `retail-erp-web`) with `dotnet run` in `RetailErp.UI`. It
   listens on http://localhost:5055.
2. `.env.local`: `API_PROXY_TARGET=http://localhost:5055` and `VITE_MOCKS=off`. Vite restarts by
   itself when the file changes.
3. Reload the page. If DevTools shows "(from service worker)" on `/Account/*` calls, the mock
   worker from an earlier mode is still registered: Application → Service workers → Unregister,
   then reload.

Notes from the first run (10 December 2026):

- Forgot and reset password still need B-3; on `off` they fail.
- For a signed-out user the backend answers a bad antiforgery token with 401, not the 400 the
  guide gives: `UseStatusCodePagesWithReExecute("/Home/Error")` sends the error to an action that
  needs sign-in. The app's retry on 400 does not fire then; a page reload gets a fresh token.
- `GET /Account/ForgotPassword` and `/Account/ResetPassword` (Razor) answer 500 on `Dev` too: their
  views are missing from the backend repository.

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

1. **P7, go-live.** Needs the backend: B-1, B-2, B-3, B-4 and B-6 in `docs/backend-requests.md`. When
   B-2 is deployed, follow "Switching to the real server" and run every smoke test again.
2. **The owner tries each screen** on the test server and lists what should change.
3. **The next module** of the menu (Procurement, Inventory, POS, Accounts, Reports). Choose it with
   the owner; the kits below are ready for it.

The kits in `src/kits`:

| Kit           | What it gives                                                                                                                       |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| `master-data` | `MasterListPage` and `MasterFormModal`, lists in the browser (`CrudApi`) or paged by the server (`createPagedList`), status, export |
| `lookups`     | `OptionSelect` for dropdowns that depend on each other, `withSaved` to keep a saved value that is no longer in the list             |
| `attachments` | `createAttachments` and `AttachmentsPanel`: list, upload, download and remove the files of a record                                 |

### Open items

- Backend requests (see `docs/backend-requests.md`).
- Profile photo is stored on the device until the backend adds B-20.
- The owner still decides per-business-unit permissions (B-5). Until then the menu flags of the
  sign-in unit count for every unit.

## Phases

| Phase             | Scope                                                                                                                                                  | Status                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| P0 Kickoff        | Decisions written down, backend requests, test accounts                                                                                                | Decisions and requests written; test accounts still needed |
| P1 Setup          | Vite, React 19, TypeScript, lint, tests, theme and styles from the all-in-one ERP, i18n, HTTP layer, dev proxy, MSW                                    | Done                                                       |
| P2 Auth and shell | Login (+ site code), forced change, forgot/reset, session boot, menu → sidebar, business-unit switcher, permission gate, keep-alive, sign-out, profile | Done on mocks; re-test on the real server when B-2 is live |
| P3 Kits           | Master-data kit on `CrudApi`, lookups with `dependsOn`, export, attachments step                                                                       | Done                                                       |
| P4 Simple masters | UOM, Department (pilots), then VAT, Category, Sub/Minor Category, Location Group, Location, Supplier/Customer Group                                    | Done on real data                                          |
| P5 Profiles       | Supplier, Customer, Item, Metal Profile, Wallet                                                                                                        | Done on real data                                          |
| P6 Users and POS  | User + Access Scope, User Role matrix, POS Counter, Counter Message, User Activity, Business Configuration, Database Backup                            | Done on real data; backup actions not verified (403)       |
| P7 Go-live        | Backend security items, same-origin production hosting                                                                                                 | Next; needs the backend                                    |

## What the shared kit already has

Copied from the all-in-one ERP and adapted (Hugeicons, antd 6): app shell (sidebar, top bar,
command palette, theme panel, profile menu, business-unit switcher), login layout, page templates
(list, form, details, wizard, section tabs), data table with column picker, fields, filters, form
modal, drawer, confirm, upload, status tags, stat cards, charts, result pages and hooks
(`useListState`, `useDisclosure`, `useUnsavedGuard`, `useHotkey`).

Copy in tables: every `DataTable` cell shows a copy button on hover and copies the text the user
sees (decorative parts marked `aria-hidden`, like initials tiles, are skipped). Set
`isCopy: false` on a column to turn it off; SL, Status, Actions and the column picker already do.
`isCopy` is added to antd's `ColumnType` in `DataTable.tsx`.

The CSS came from an antd 5 project. antd 6 renamed some inner classes, so a copied rule can
silently stop matching. Fixed on 10 December 2026:

| antd 5                                            | antd 6                                               |
| ------------------------------------------------- | ---------------------------------------------------- |
| `.ant-modal-content`                              | `.ant-modal-container`                               |
| `.ant-table-cell-fix-right`, `-right-first`       | `.ant-table-cell-fix-end`, `-end-shadow`             |
| `.ant-checkbox-inner` (the box)                   | `.ant-checkbox` itself                               |
| `.ant-select-selector` (the box)                  | `.ant-select` itself                                 |
| `.ant-select-selection-item` (single value)       | `.ant-select-content`                                |
| `.ant-select-arrow` wrapping `.ant-select-suffix` | `.ant-select-suffix` wrapping `.anticon`             |
| `.ant-steps-item-description`                     | `.ant-steps-item-content`                            |
| `.ant-table-measure-cell` (padding reset by antd) | no class: our row padding hit the hidden measure row |

Two antd 6 behaviour changes are undone too: a selected option that is also active now uses the
global `controlItemBgActiveHover` (dark), so the Select theme sets it to `primarySoft`; and an
open Select dims its value to `opacity: 0.25`, so `fields.css` shows it in the placeholder colour
as antd 5 did. The table container's fixed-column shadows (`::before`, `::after`) reach 1px below
the table, which gave every list a vertical scrollbar; they now stop at the bottom edge.

Cross-check on 11 December 2026 (same theme and CSS rendered with antd 5 and antd 6, 77
measurements of fields, buttons, tables, modal, drawer, menus, tooltips, toasts and more). Four
more fixes made them match: the form label gap (antd 6's vertical label rule out-ranked
`.erp-form`, 8px instead of 2px); select height (antd 6 sizes it from padding, 28.4px instead of
30px, so `fields.css` sets a minimum); popover and tooltip shadows (antd 6 uses a `filter` drop
shadow and ignores `boxShadowSecondary`); toast offset (`App` `message.top`, 16px as before).

If a copied component looks off, check its selectors first. Server-rendering a component with
`react-dom/server` shows its real class names quickly.

Menu icons: the database stores Remix names without the `ri-` prefix (the Razor menu adds it), so
`iconNameFor` accepts both forms.

## References

- Backend guide: `RetailErp-React-Frontend-Guide.pdf` (not in the repo, 21 MB). Keep a copy next
  to the project on each machine.
- Architecture and start plan: https://claude.ai/artifact/6zHuUvT7rbQcYBT8N4vdaB
