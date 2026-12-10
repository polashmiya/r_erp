Build the next feature of this project: FEATURE NAME, using the REAL backend at https://test.ovijansolution.com. Finish this one feature completely, then stop. Do not start any other feature.

Before you start, read these:

- docs/roadmap.md, docs/workflow.md, .claude/CLAUDE.md, docs/conventions.md, docs/decisions.md, and the "Adding a screen" part of README.md
- The features already built in src/modules/system-setup/. Reuse the kits in src/kits and follow the same shape as the existing features.
- The backend guide: D:\personal\RetailErp-React-Frontend-Guide.pdf. Read chapter CHAPTER NUMBER (FEATURE NAME) in full: screens, UI spec, form fields, every endpoint card, the error cases and the Caveats box. Also read the feature's rows in Appendix A and Appendix C.

Real data:

- Sign in through the dev sign-in bridge as docs/workflow.md describes (VITE_MOCKS=proposed, account from E2E_USER/E2E_PASSWORD in .env.local). Never write the account into code or docs.
- If the real server is not reachable or the bridge fails, stop and tell me. Do not fall back to mock data.

What to build:

1. The feature in src/modules/system-setup/FEATURE-FOLDER/ with the fixed shape: constants.ts, types.ts, api.ts, i18n.ts, fixtures.ts, routes.tsx, pages/ and components/ only if needed. Add its routes to src/modules/system-setup/routes.tsx.
2. Extend a kit only when this feature needs something the kit can't do yet. Keep the change small and reusable.
3. Follow the guide's behaviour exactly. Wherever the real server answers differently from the guide, follow the real answer and list the difference in your report.
4. Anything special for this feature: NOTES FROM THE CAVEATS BOX (for example: server paging, cascading dropdowns, delete with confirm, attachments, import/export).

Test data on the real server:

- Create test records with a clear prefix (for example ZZT) and list them in the report.

Environment on this PC:

- pnpm and npm only work with the system Node 24 first on PATH. In PowerShell run $env:Path = "C:\Program Files\nodejs;" + $env:Path, then call tools by path.
- Playwright has no bundled browser here. Use channel 'msedge' in a temporary config, and delete it afterwards.

Definition of done:

- Every item of this feature's Appendix C checklist passes against the real server.
- No literal text, colour, size, path or URL in components.
- Works in light and dark, English and Bangla, desktop and phone, checked in a real browser.
- A smoke spec e2e/smoke/FEATURE.spec.ts and unit tests for any new kit logic.
- pnpm check and pnpm build pass, and all existing smoke tests still pass.
- Update docs/roadmap.md: what is done, which data is real, and the next feature.
- Do not commit or push.

When you finish, report: what you built, the files you added or changed, differences between the guide and the real server, the test records you created, and the Appendix C results.
