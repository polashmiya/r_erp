# Roadmap

## Where we are

P1 and P2 are done on mocks (10 December 2026). The app signs in, loads the menu and business
units, switches units, guards screens by menu flags, keeps the session alive and has a profile page
with a photo. Every System Setup menu entry opens a "coming soon" page for now.

Next: P3 — port the master-data kit from the all-in-one ERP onto the `CrudApi` shape, then the
first pilot screen (Unit of Measurement).

## Working on another machine

1. Install Node 24 and pnpm (`corepack enable`).
2. `pnpm install`, then `pnpm dev`.
3. Sign in as `admin` / `Admin@123` (mock session).

## Phases

| Phase             | Scope                                                                                                                                                  | Status                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- |
| P0 Kickoff        | Decisions written down, backend requests sent, test accounts                                                                                           | Decisions done; requests in `backend-requests.md`          |
| P1 Setup          | Vite, React 19, TypeScript, lint, tests, theme and styles from the all-in-one ERP, i18n, HTTP layer, dev proxy, MSW                                    | Done                                                       |
| P2 Auth and shell | Login (+ site code), forced change, forgot/reset, session boot, menu → sidebar, business-unit switcher, permission gate, keep-alive, sign-out, profile | Done on mocks; re-test on the real server when B-2 is live |
| P3 Kits           | Master-data kit on `CrudApi`, lookups with `dependsOn`, export, attachments step                                                                       | Next                                                       |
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
