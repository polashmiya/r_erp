# Roadmap

Read this first when you start on a new machine or a new session.

## Where we are

Last updated: 31 December 2026.

**Every System Setup screen is built (P3 to P6)** and is on `main`. **The other modules are built too
(P8 to P13, all 28 steps)**, on `new-development-27`. They read and write the real test server. `Me`
and `Menu` are still mocked, because the backend has not deployed them (B-2, B-3). P7, go-live, waits
for the backend.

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
- Dashboard with charts for sales, purchase, stock and dues. **Its numbers are samples** until the
  server has an endpoint (owner's choice, 31 December 2026). All of them are in
  `src/modules/dashboard/sample.ts`; the page says "Sample data".
- Profile page (photo, account, theme, language, password).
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

| Group              | Screens                                                                                                                                                                                                                                       |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| User Management    | User (access scope, lock, password reset), User Role (permission matrix, assign users), User Activity (log, details, summary)                                                                                                                 |
| Organization       | Location Group, Location, Business Configuration (read-only), Database Backup                                                                                                                                                                 |
| Item Configuration | Department, Category, Sub Category, Minor Category, Unit of Measurement, VAT Setup, Metal Profile, Item Profile                                                                                                                               |
| Partners           | Supplier Group, Customer Group, Supplier Profile, Customer Profile (both with files)                                                                                                                                                          |
| POS                | POS Counter, Counter Message, Wallet                                                                                                                                                                                                          |
| Purchase           | Purchase Receive (drafts, receive, batches, free items, print), Purchase Return (with or without a GRN, history, receipt), Purchase Return Approval                                                                                           |
| Accounts           | Supplier Payment (by supplier or GRN), Chart of Accounts (foldable tree), Bank Account (statement), Journal Entry (six types), Journal Approval, Financial Statements                                                                         |
| Inventory          | Dispose and Stock Adjustment (list, form with stock per item, CSV import, draft, print, delete) and their approvals (review, approve, reject)                                                                                                 |
| Production         | Catalog Design (designs with metals, stones and image, automatic code, Excel import and export), Bill of Material (materials, wastage, overheads, live cost, default)                                                                         |
| Reports            | Purchase Received and Return, Item Disposal, Stock Adjustment, Supplier Analysis, Sales Analysis, Net Profit and Loss, Discount, Customer Analysis, Item Ledger, Payment Collections, Invoice Register (views, groups, details behind a name) |

Left out on purpose, because the server or the plan has no place for it yet:

- Saving Business Configuration: the server has only the read endpoint.
- Category images, and the display order and e-commerce switch of a category: not on the server.
- Customer import (`ImportCustomers` with a dry run): not built.
- The e-commerce part of an item (extra images, counts and its filter): not on the server.
- A full customer or item export: the server returns at most 10,000 rows per call, so a longer list
  must be filtered first.

Not checked on real data: running, cancelling and downloading a database backup (the test account
gets 403), assigning a counter message to a counter, a user who may see only some branches, an item
barcode made by the server, saving a child item, and rejecting a document.

On 31 December 2026 one small chain of `ZZT` documents was posted for real through the screens:
receive, return with approval, dispose, adjustment, supplier payment and a journal with approval.
Such documents can never be removed, so the browser tests fake the final step.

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

1. **P7, go-live.** Waits for the backend: B-1, B-2, B-3, B-4 and B-6 in `docs/backend-requests.md`.
   When B-2 is deployed, follow "Switching to the real server" and run every smoke test again.
2. **The owner tries each screen** on the test server and lists what should change.
3. **Finish the checks of 31 December 2026.** The seven UI changes (row sheet, popups and dropdowns as
   sheets, folded row buttons, dashboard, phone top bar) are committed. Work paused before every
   browser test had run again:
   - Not run after them: `journal-entry`, `payment-reports`, `purchase-reports`, `stock-reports`,
     `user-activity` and the setup screens other than Department and Item Profile. A phone list now has
     `⋮` and the sort button in the "Filters" region, so a test must name the button it wants.
   - `item-profile.spec.ts` line 183 failed once: "This Barcode already exists." did not show within
     20 seconds. The cause is not known yet.
   - Nothing was tried on a real phone.

## Plan: the next modules

The owner set the order on 28 December 2026: password reset, Procurement, Inventory, Production,
Accounts, Reports. 28 steps, one commit each. Work from the top and set the status when a step is
done.

On 28 December 2026 every page below opened in the old app on the test server, and the main list or
report endpoint of each one answered, except Supplier Analysis: it wants branches and warehouses
first, so it is not seen with data yet. Saving is not tried yet for any of them.

Size compares the screens with each other: S is a small dialog or a variant of a finished screen, M a
normal screen, L a screen with many rules.

### P8 Password reset

| #   | Screen               | What it does                                                                | Size | Status |
| --- | -------------------- | --------------------------------------------------------------------------- | ---- | ------ |
| 1   | User: reset password | An admin sets a new password for a user (`/SystemSetup/User/ResetPassword`) | S    | Done   |

### P9 Procurement

| #   | Screen                   | URL                                   | What it does                                                                                      | Size | Status |
| --- | ------------------------ | ------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- | ------ |
| 2   | Purchase Receive         | `/Procurement/PurchaseReceive`        | List, view, print; form with item search and barcode, free items, VAT, discount; Draft → Received | L    | Done   |
| 3   | Purchase Return          | `/Procurement/PurchaseReturn`         | With a GRN or without one; Pending → Approved, Rejected or Cancelled; history, print              | L    | Done   |
| 4   | Purchase Return Approval | `/Procurement/PurchaseReturnApproval` | Approve, or reject with a reason                                                                  | S    | Done   |
| 5   | Supplier Payment         | `/Accounts/SupplierPayment`           | Due, invoice and paid lists; pay a supplier or chosen GRNs; delete a payment; voucher PDF         | L    | Done   |

### P10 Inventory

| #   | Screen                    | URL                                  | What it does                                                                                                      | Size | Status |
| --- | ------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ---- | ------ |
| 6   | Dispose                   | `/Inventory/ItemDispose`             | List and form with stock per item; Draft → Pending → In Review → Approved or Rejected                             | L    | Done   |
| 7   | Dispose Approval          | `/Inventory/ItemDisposeApproval`     | Send to review, approve, reject                                                                                   | S    | Done   |
| 8   | Stock Adjustment          | `/Inventory/StockAdjustment`         | The same endpoints as Dispose with another type; the counted quantity is entered; CSV import for this and Dispose | M    | Done   |
| 9   | Stock Adjustment Approval | `/Inventory/StockAdjustmentApproval` | As step 7                                                                                                         | S    | Done   |

### P11 Production

| #   | Screen           | URL                          | What it does                                                                                                    | Size | Status |
| --- | ---------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------- | ---- | ------ |
| 10  | Catalog Design   | `/Production/CatalogDesign`  | Designs with metals, image, automatic code, Excel import and export; locks design-managed items in Item Profile | L    | Done   |
| 11  | Bill of Material | `/Production/BillOfMaterial` | Materials, outputs and overheads with a live cost preview from the server; default BOM                          | L    | Done   |

### P12 Accounts

| #   | Screen               | URL                              | What it does                                                                                               | Size | Status |
| --- | -------------------- | -------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---- | ------ |
| 12  | Chart of Accounts    | `/Accounts/ChartOfAccountsSetup` | Classes, categories and account heads: create, edit, status, delete                                        | L    | Done   |
| 13  | Bank Account         | `/Accounts/BankAccountSetup`     | List, form, details, new bank branch                                                                       | M    | Done   |
| 14  | Journal Entry        | `/Accounts/JournalEntry`         | Six voucher types, voucher templates, change the date or delete a posted voucher, audit log                | L    | Done   |
| 15  | Journal Approval     | `/Accounts/JournalApproval`      | Approve pending vouchers, one or many                                                                      | M    | Done   |
| 16  | Financial Statements | `/Accounts/FinancialStatements`  | Ledger, Trial Balance, Income Statement, Balance Sheet; also the Payment Ledger button in Supplier Profile | L    | Done   |

### P13 Reports

| #   | Report              | URL                               | Size | Status |
| --- | ------------------- | --------------------------------- | ---- | ------ |
| 17  | Purchase Received   | `/Reports/PurchaseReceivedReport` | L    | Done   |
| 18  | Purchase Return     | `/Reports/PurchaseReturnReport`   | M    | Done   |
| 19  | Item Disposal       | `/Reports/ItemDisposalReport`     | M    | Done   |
| 20  | Stock Adjustment    | `/Reports/StockAdjustmentReport`  | M    | Done   |
| 21  | Supplier Analysis   | `/Reports/SupplierAnalysisReport` | M    | Done   |
| 22  | Sales Analysis      | `/Reports/SalesAnalysisReport`    | M    | Done   |
| 23  | Profit/Loss         | `/Reports/NetProfitLossReport`    | M    | Done   |
| 24  | Discount            | `/Reports/DiscountReport`         | M    | Done   |
| 25  | Customer Analysis   | `/Reports/CustomerAnalysis`       | M    | Done   |
| 26  | Item Ledger         | `/Reports/ItemLedger`             | L    | Done   |
| 27  | Payment Collections | `/Reports/PaymentReport`          | M    | Done   |
| 28  | Invoice Register    | `/Reports/InvoiceRegisterReport`  | M    | Done   |

Steps 17 to 20 come first because they share the same filters, grouping and totals. Of the four
months tried for sales (March, June, September, December 2026) only September had data, so test the
sales reports with September 2026.

### Shared parts

Built inside the first screen that needs them and moved to `src/kits` when the second one does:

- **Documents** (steps 2 to 9): in `src/kits/documents` since step 3. It has the
  approve and reject dialog since step 4 (`useApproval`), and since step 5 the dialog that asks for a
  reason (`ReasonModal`) and lists from any endpoint (`createDocumentListFrom`).
- **Vouchers** (steps 5, 14 and 15): `src/kits/vouchers` shows and prints a journal voucher.
- **Ledger** (step 16): `src/kits/ledger`, the entries of one account, customer or supplier.
- **Reports** (steps 16 to 28): `src/kits/reports` has the page that runs a report after View, the
  period field and the print sheet.
- **Analysis reports** (steps 17 to 28): `src/modules/reports/analysis` is one screen driven by a
  config per report (`reports/*.ts`: endpoint, view and group ids, measures, columns). It has the
  filters that depend on each other, grouping with subtotals, server paging, the dialog behind a
  name, Excel and print, and a statement under the table (Net Profit and Loss, Payment Collections). `AnalysisTabs` shows
  several configs on one page. `headingOf` of
  `DataTable` and `PrintTable` draws a full-width heading row.

### A step is done when

- the screen works in English and Bangla, light and dark, desktop and phone;
- `pnpm check` passes and its browser test passes on the real server;
- the mock menu (`src/mocks/data.ts`) has the screen under the module the real menu uses;
- it is committed and its status here says Done.

### To settle with the owner

| Question                                                                                                                                                                              | Needed before | Until answered                                                                                                           |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| A received purchase and an approved return, dispose or adjustment change stock and ledger and cannot be deleted. May the tests post small ones with a `ZZT` supplier and `ZZT` items? | Step 2        | Yes (31 December 2026). The whole chain was posted once through the screens; the browser tests still fake the final step |
| Journal Entry: must the total equal the Control Amount, or only not exceed it?                                                                                                        | Step 14       | Answered (31 December 2026): it may not exceed it, it need not be equal                                                  |

### Known limits

- **Reports of the server that are not right** (seen with `ZZT` documents on 31 December 2026):
  Purchase Received leaves out what was returned and paid; Supplier Analysis shows no stock although
  8 pieces were left, and fills only one supplier when asked for several (the app asks one by one);
  Profit/Loss sends no gross sale and no margin (the app works the profit out from net sale and cost);
  Discount calls every supplier "Unassigned" (it reads the empty name in the item table);
  Item Ledger has no movements after 31 August 2026 and always sends 0 as the current stock (the app
  shows opening and closing stock, and the stock by warehouse from another endpoint).
- The server lets any signed-in user call `ResetPassword` (B-1), and it does not check how strong the
  new password is. The app checks the strength and shows the action by the menu flag.
- The link between a design and an item is off for the test business unit, so the lock in Item Profile
  can be tested only with made-up answers.
- Job cards of a BOM are not in the backend, so "used in production" is always no.

### Not in this plan

- Purchase Order and POS Policy Setup: in the menu, but the server answers 404.
- E-commerce admin: 18 pages in the old code; the three tried on the test server answer 404.
- Real numbers on the dashboard: there is no endpoint for them.
- Customer import, and adding users to many POS counters at once.
- A POS sales screen: the old app's menu has none.

### Kits in `src/kits`

| Kit           | What it gives                                                                                                                                                                                                                                                                                                |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `master-data` | `MasterListPage` and `MasterFormModal`, lists in the browser (`CrudApi`) or paged by the server (`createPagedList`), status, export                                                                                                                                                                          |
| `lookups`     | `OptionSelect` for dropdowns that depend on each other, `withSaved` to keep a saved value that is no longer in the list, options of branches, warehouses, departments and categories                                                                                                                         |
| `attachments` | `createAttachments` and `AttachmentsPanel`: list, upload, download and remove the files of a record                                                                                                                                                                                                          |
| `documents`   | `DocumentListPage` (paged list with filters, totals, export), `DocumentDetailsPage`, item lines (`ItemEntry`, `ItemFinder`, `PasteItems`, `LineTable`, `useLines`), `LinesSection`, `DocumentSummary`, supplier and location fields, status tag, history, `DocumentPrint` (A4) and `DocumentReceipt` (80 mm) |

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
| P7 Go-live        | Backend security items, same-origin production hosting                                                                                                 | Waits for the backend                                      |
| P8 Password reset | An admin resets a user's password                                                                                                                      | Done on real data                                          |
| P9 Procurement    | Purchase Receive, Purchase Return, Return Approval, Supplier Payment                                                                                   | Done on real data; tests fake the final steps              |
| P10 Inventory     | Dispose, Stock Adjustment and their approvals                                                                                                          | Done                                                       |
| P11 Production    | Catalog Design, Bill of Material                                                                                                                       | Done                                                       |
| P12 Accounts      | Chart of Accounts, Bank Account, Journal Entry, Journal Approval, Financial Statements                                                                 | Done on real data; tests fake vouchers and approvals       |
| P13 Reports       | 12 reports                                                                                                                                             | Done                                                       |

## What the shared kit already has

Copied from the all-in-one ERP and adapted (Hugeicons, antd 6): app shell (sidebar, top bar,
command palette, theme panel, profile menu, business-unit switcher), login layout, page templates
(list, form, details, wizard, section tabs), data table with column picker, fields, filters, form
modal, drawer, confirm, upload, status tags, stat cards, charts, result pages and hooks
(`useListState`, `useDisclosure`, `useUnsavedGuard`, `useHotkey`).

Added for the document screens (Purchase Receive is the example): a `totals` row on `DataTable` and
`ListPageLayout`, `isAmount` on the column a phone card shows as its amount, `standalone` on a form
submit action (its own button beside the main one, also Ctrl+Enter), `PrintSheet` (A4, or `receipt` for 80 mm paper, always
light), `amountInWords` (Lakh and Crore, both languages) and `formatQuantity`.

### One design for every list, form and view (31 December 2026)

Change a look or a behaviour in the shared piece below and every screen follows.

| To change                                                 | Go to                                                                             |
| --------------------------------------------------------- | --------------------------------------------------------------------------------- |
| Filters: form on desktop, sheets on a phone, View button  | `src/shared/ui/filters`, `useStagedFilters` and `useListState`, `filters.css`     |
| Phone: top bar (page name, unit, bell, account)           | `Topbar`; `PageContainer` puts the page name in it through `barSlot`              |
| Phone: page buttons, row menu, sorting                    | `CompactActions`, `ActionSheet`, `RowActions`, `SortSheet`                        |
| Quick view of a row, saved filters, the list page         | `RowPreview`, `SavedViews`, `ListPageLayout`                                      |
| Form steps, hidden details, bottom bar, "Fix this first"  | `FormPageLayout` (`steps`, `totals`), `FormSteps`, `FormCards`                    |
| Phone form: tabs, error bar, bottom bar                   | `FormPageLayout`; `FormTabs` and `FormBar` in `FormSteps`, `form-tabs.ts`         |
| Phone form: dropdown and date as a sheet                  | `AppSelect`, `AppMultiSelect`, `DateInput`; they ask `usePhoneForm()`             |
| Phone form: popup form as a full sheet                    | `FormModal`, `AppModal`, `BottomSheet`                                            |
| Report filters: form on desktop, line and sheet on phone  | `ReportPage`, `PeriodPicker` in `src/kits/reports`; `FilterLine`, `DatePresets`   |
| Phone form: item table, add sheet, row sheet              | `LineBriefTable`, `LineAdder`, `LinePairs` in `src/kits/documents`                |
| View page: header, money bar, tabs, details at the side   | `DetailsPageLayout` (`money`, `aside`), `RecordHeader`, `MoneyBar`, `TotalList`   |
| View page of a document with item lines                   | `DocumentDetailsPage` in `src/kits/documents`                                     |
| Item lines: table, side panel, keyboard, undo             | `src/kits/documents/lines`; a screen only describes its columns in a `LineLayout` |
| Adding items: search, browse, scan, paste from Excel      | `src/kits/documents/entry`; a screen only describes its items in an `ItemSource`  |
| Phone: a report row, a view popup, the pager              | `CardList` (row sheet), `AppModal`, `DataTable`                                   |
| How many buttons a document row shows                     | `foldActions`, `ROW_ACTION_MAX` and `ROW_ACTION_MAIN` in `src/shared/ui/table`    |
| Charts: line, column, bar, heatmap, chart or table switch | `src/shared/ui/charts`; colours are `chartHues` in `design-tokens.ts`             |
| Styles of all of the above                                | `src/shared/styles/documents.css`                                                 |

- On a phone every list is rows without gaps (`CardList`): title and two facts at the start, the
  `isAmount` column and the status at the end (`isTitle` picks another title than the first column), the pager fixed at the bottom. Other numbers get
  their column name in front. `mobileCards={false}` shows the table instead.
- The top bar on a phone has the colour of the sidebar. It shows the page name with the business unit
  under it, the bell and the account; the dashboard shows the logo and the app name instead. A page
  with `backTo` has a back arrow in place of the menu button. Theme, language and help are in the
  account sheet.
- Above the rows on a phone: search with `⋮` and `+`, status tabs and one filter line with the sort
  button. The line opens a sheet with all filters and one View button. `⋮` of a row opens
  its actions in a sheet with the row's own title.
- On a phone a tap on a report row opens a sheet with every column of that row. A view popup fills
  the screen; it shows two buttons and keeps the rest behind `⋮`. A dropdown sheet has "Find" only
  from 8 options.
- A document row with more than three buttons shows View and Edit (or Approve); the rest is behind `⋮`. Master
  lists keep all their buttons.
- A filter or a search text is sent only after View or Enter. Until then the changed fields are
  dashed and the list is faded. Saved filters, Clear all and the status tabs apply at once.
- On desktop the search, the filter button and the saved filters are in the page header. The filter
  fields (label above, as in a form) and the status tabs stay hidden until the filter button opens
  them; a dot on the button says that a filter is in use.
- The item search and the barcode scan answer while typing.
- A form with `steps` shows errors after the first Save, then checks while typing.
- On a phone every form has its title in the top bar, fields side by side (`wide` for a full row), an error
  bar and the Save button at the bottom. Dropdowns and dates open as a sheet, a popup form fills the
  screen, and other actions are behind `⋮`. A form gets this from the shared layout, so use
  `AppSelect` or `AppMultiSelect` in a form, never antd's `Select`.
- A report on a phone has the same filter line: it opens a sheet with the report's fields and one
  View button, which closes the sheet and shows the report. Pass `details` to `ReportPage` to show
  what was asked in the line. Report fields use `AppSelect` and `AppMultiSelect` too.
- A form with `steps` shows them as tabs on a phone: `count` puts the number of items on a tab,
  `inTab` moves a step into another tab. Items are a table; tap a row to edit it. `LineAdder` (or
  `ItemEntry` with a `maker`) is the "Add" button and its sheet. A `LineColumn` can say `brief`
  (short value in the phone table), `isFor` (only some lines have it) and `isResult` (the server
  works it out, so the add sheet hides it).
- A stock count starts empty. "Same" takes the system stock.
- The camera scan needs `BarcodeDetector` (Chrome on Android). Elsewhere the code is typed.
- Browse shows at most 100 items at a time, the limit of the server.
- Smoke tests drive lists with `e2e/support/list.ts` and read form errors with
  `e2e/support/form.ts`.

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
