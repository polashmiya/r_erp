Build the first real feature of this project: Unit of Measurement (UOM), using the REAL backend at https://test.ovijansolution.com. Finish this one feature completely, then stop. Do not start any other feature.

Before you start, read these:

- docs/roadmap.md, especially "Where we are", "What is real and what is mocked" and "Next steps"
- .claude/CLAUDE.md, docs/conventions.md, docs/decisions.md, and the "Adding a screen" part of README.md
- The backend guide (the API contract): D:\personal\RetailErp-React-Frontend-Guide.pdf. Read chapter 10.5 (Unit of Measurement) in full: screens, UI spec, form fields, every endpoint card, the error cases and the Caveats box. Also read chapters 3 (API conventions), 4.1–4.3 (authentication), 7.4–7.7 and 7.10–7.11 (list, create/edit, status, delete, export, errors), and the UOM rows of Appendix A and Appendix C.

Use real data. Step 1 comes before any UOM code:

1. The JSON login endpoints (B-2: Antiforgery, LoginApi, Me, Menu, LogoutApi) are not on the test server yet. A real login cookie comes from the dev sign-in bridge in vite.config.ts: open http://localhost:5173/__legacy/Account/Login, sign in on the legacy Razor page through the proxy, and the server sets the real auth cookie on localhost.
2. Set VITE_MOCKS=proposed in .env.local. Then only the endpoints the server does not have yet stay mocked, and GetUserScopes and all UOM calls go to the real server.
3. Make sure this works first: after the bridge sign-in, also sign in on our own login page (mock admin / Admin@123, because LoginApi is still mocked). The top-bar business units must then come from the real GetUserScopes, and a GET to /SystemSetup/UnitOfMeasurement/GetAllUOM must return real data.
4. I will give you a real test account. Read it from E2E_USER and E2E_PASSWORD in .env.local. Never write it into code, docs or commits. If the variables are missing, ask me for them.
5. If the bridge does not work (for example the legacy form post fails behind the proxy), stop and tell me exactly what failed before doing anything else. Do not quietly fall back to mock UOM data. Fix the bridge only if the fix is small and stays in vite.config.ts.

What to build:

1. The master-data kit, only as much as UOM needs. Port it from D:\personal\all-in-one-erp\apps\erp-web\src\common\master-data into src/kits/master-data, keeping the same look and UX. Replace its own API client and metadata engine with a simple CrudApi contract: { mode: 'server' | 'client', useList, useOne?, useSave, useSetStatus?, useDelete? }. Build it so the next screens (Department, VAT and so on) can reuse it, but add nothing that UOM does not use.
2. The UOM feature in src/modules/system-setup/unit-of-measurement/, with the fixed feature shape: constants.ts (UOM_LOCATION = the legacy URL, UOM_API with each URL from the guide), types.ts (DTOs with the exact PascalCase names from the cards, checked against the real responses), api.ts (TanStack Query hooks that send accountId/branchId from useBu() exactly as the cards name them), i18n.ts (English and Bangla), fixtures.ts (real response samples, with any personal data removed, for unit tests), routes.tsx (handle.feature = UOM_LOCATION), and pages/UomPage.tsx built on the kit.
3. Follow the guide's behaviour exactly: a client-side list, stat cards, search and status filter, a create/edit modal, the code locked after create, status changed by re-posting EditUOM with IsActive flipped (there is no toggle endpoint), the full record saved on edit, server messages shown exactly as sent, and export if the chapter asks for it. Hide or disable actions with usePermission(UOM_LOCATION).
4. Register the module in the router and the i18n resources the way the existing modules do. Add a src/modules/system-setup/routes.tsx that will hold every System Setup feature.
5. Wherever the real server answers differently from the guide (field names, Id vs ID, envelope shape, messages), follow the real answer and list every difference in your report.

Test data on the real server:

- Create test records with a clear prefix (for example a code starting with ZZT) so they are easy to find. There is no delete endpoint for UOM, so make as few as you need and list them in the report.

Environment on this PC:

- pnpm and npm only work with the system Node 24 first on PATH. In PowerShell run $env:Path = "C:\Program Files\nodejs;" + $env:Path, then call tools by path (for example node node_modules/vitest/vitest.mjs run, node node_modules/vite/bin/vite.js).
- Playwright has no bundled browser here. Use channel 'msedge' in a temporary config, and delete that config afterwards.

Definition of done:

- Every item of the UOM checklist in the guide's Appendix C passes against the real server.
- No literal text, colour, size, path or URL in components. Everything comes from i18n, theme tokens or constants.
- Works in light and dark, English and Bangla, desktop and phone. Check it in a real browser with Playwright and look at the screenshots.
- A smoke spec e2e/smoke/uom.spec.ts that signs in through the bridge with E2E_USER/E2E_PASSWORD and covers list, create, edit, status change and a server validation message. Unit tests for any kit logic.
- pnpm check passes, pnpm build passes, and the existing auth smoke tests still pass.
- Update docs/roadmap.md: what is done, which data is real, how to sign in through the bridge, and the next feature (Department).
- Do not commit or push.

When you finish, report: what you built, the files you added, which data is real and which is still mocked, every difference between the guide and the real server, the test records you created, and the Appendix C results.
