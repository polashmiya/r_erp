# Conventions

Short rules for people and AI assistants working in this repository.

## Keep it simple

- Build only what was asked. No extra options, layers or generic helpers until a second real use exists.
- Reuse the kit in `src/shared/ui` before writing a component. A change that should apply to every
  screen goes into the shared piece, not into one feature.
- Lists, item forms and view pages use the shared layouts. A screen describes its filters, columns,
  steps and totals; it does not draw them. The table in `docs/roadmap.md` ("One design for every
  list, form and view") says where each part lives.
- Forms use `AppSelect` or `AppMultiSelect`, not antd's `Select`; on a phone they open as a sheet.
- No code comments. If one is truly needed, one short line.

## No hardcoding

- Text: an i18n key with English and Bangla, in the feature's `i18n.ts`.
- Colours, spacing, radius, font sizes: CSS variables (`var(--erp-…)`) or `@/shared/theme` tokens.
  The gap between the sections of a page is `--erp-section-gap`.
  No hex values or pixel sizes in feature code.
- URLs: screen paths and API URLs live in the feature's `constants.ts`; auth and home paths in
  `src/config/paths.ts`. Limits, sizes and timings in `src/config/app.config.ts`.
- Icons: `<AppIcon name="…" />` from `@/shared/ui`. Add new names to `src/shared/ui/icons/icons.ts`.

## Backend contract

- Call the backend only through `get`/`post` from `@/shared/api`, inside a feature's `api.ts`.
- DTO field names are copied exactly from the guide (PascalCase, `Id` or `ID` as the card says).
  No case conversion.
- Send `accountId` and `businessUnitId` (or `branchId`, as the card says) from `useBu()`.
  Start query keys with `[bu.accountId, bu.businessUnitId, …]`.
- Show the server's message as sent. A message with an `ErrorField` goes on that field.
- Edit saves the whole record (`{ ...loaded, ...formValues }`), never only changed fields.

## Structure

- Imports point down only: `app → modules → shared → config`.
- Use `@/…` or one level of `./`/`../`. ESLint blocks deeper relative paths.
- Folder names are kebab-case English; the URL keeps its legacy casing in `constants.ts`.
- Pages are named `<Thing><Kind>Page` and are lazy-loaded with `lazyPage`.

## Before you push

- `pnpm check` passes (types, lint, unit tests).
- Screens work in light and dark, English and Bangla, desktop and phone.
- UI changes are checked in a real browser (`pnpm test:e2e`).
