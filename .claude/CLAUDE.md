# Project rules

## Start here

- Read `docs/roadmap.md` ("Where we are" and "Next steps") before starting or continuing work, and
  update it when a phase or a big step is done.
- The feature workflow is in `docs/workflow.md`. Build one feature per session, from its prompt in
  `docs/prompts/`.
- Decisions are in `docs/decisions.md`, code rules in `docs/conventions.md`, folder layout and the
  feature shape in `README.md`.

## Simplicity

- Keep code small and readable. Build only what was asked; no extra layers or options.
- Reuse `src/shared/ui`, `src/shared/hooks` and `src/shared/utils` before writing new code.
- No code comments. If one is truly needed, one short line.

## No hardcoding

- Text comes from i18n keys in English and Bangla.
- Colours, spacing and sizes come from theme tokens or `--erp-*` CSS variables.
- URLs, limits and timings come from `constants.ts`, `src/config/paths.ts` or
  `src/config/app.config.ts`.

## Backend

- The RetailErp guide is the contract. Call the backend only from a feature's `api.ts` through
  `@/shared/api`. Keep DTO names exactly as the guide writes them.
- Use mocks in `src/mocks` only for endpoints the server does not have yet.

## Working rules

- Run `pnpm check` before finishing. Check UI changes in a real browser with Playwright.
- Run Prettier only on files you changed.
- Do not commit or push unless asked.
