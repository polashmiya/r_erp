# How we work on this project

One feature at a time, each from its own prompt file, checked against the real backend.

## The loop for every feature

1. **Pick the next feature** from "Next steps" in `docs/roadmap.md`. The order follows the guide's
   implementation order: UOM → Department → VAT → Category → Sub Category → Minor Category →
   Location Group → Location → Supplier/Customer Group, then the profiles, then users and POS.
2. **Write the prompt.** Copy `docs/prompts/_template.md` to `docs/prompts/NN-feature-name.md`
   and fill in the feature name, the guide chapter and anything special from its Caveats box.
3. **Start a new Claude Code session** in this folder and send:
   `Do the task in docs/prompts/NN-feature-name.md.`
4. **Review the result.** Run the app, try every action yourself, read the report (differences
   between the guide and the real server, test records created, Appendix C results).
5. **Commit** once you are happy (see "Git" below), then push.
6. The session has already updated `docs/roadmap.md`. Check that "Where we are" is right before
   you close it.

Never ask for two features in one session. A feature is done only when its Appendix C checklist
passes against the real server.

## Daily start

```bash
pnpm install          # after pulling new changes
pnpm dev              # http://localhost:5173
```

Then sign in, depending on `VITE_MOCKS` in `.env.local`:

| `VITE_MOCKS` | Data                  | How to sign in                                                                                                         |
| ------------ | --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `session`    | All mock              | App login page: `admin` / `Admin@123`                                                                                  |
| `proposed`   | Real data, mock login | 1. `http://localhost:5173/__legacy/Account/Login` with your real account, 2. app login page with `admin` / `Admin@123` |
| `off`        | All real              | App login page with your real account (only after the backend ships B-2)                                               |

Restart `pnpm dev` after changing any env file.

## `.env.local` (never committed)

```
VITE_MOCKS=proposed
E2E_USER=your-test-username
E2E_PASSWORD=your-test-password
```

Create it again on every new machine. The browser tests read the test account from here.

## Checks before a commit

```bash
pnpm check            # types, lint, unit tests
pnpm build
pnpm test:e2e         # browser smoke tests (run `pnpm exec playwright install chromium` once)
```

## Git

- Work on the branch the owner names. Do not make a branch per feature.
- One commit per finished screen, with its smoke test.
- Commit messages say what changed for the user: `Add Unit of Measurement screen`.
- The owner pushes and merges to `main` when the checks pass.
- `.env.local`, `node_modules` and `dist` are ignored. Never commit passwords.

## When the backend changes

- An endpoint the app mocks goes live: delete its handler in `src/mocks/auth-handlers.ts`, test
  it, and update the table in `docs/roadmap.md`.
- B-2 (JSON login) goes live: set `VITE_MOCKS=off` and stop using the bridge.
- A new backend project replaces the old one: point `API_PROXY_TARGET` at it in `.env.local` and
  run every smoke test. Differences are backend bugs against the guide.
- New requests for the backend team go in `docs/backend-requests.md`.
