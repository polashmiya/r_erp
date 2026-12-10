# What we need from the backend team

IDs match Appendix B of the guide. B-20 is new.

| ID         | What                                                                                                                                   | Blocks                                               | Until then                                                                 |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------- |
| B-2        | `GET /Account/Antiforgery`, `POST /Account/LoginApi`, `GET /Account/Me`, `GET /Account/Menu`, `POST /Account/LogoutApi`                | Real sign-in                                         | MSW (`VITE_MOCKS=session`) and the dev sign-in bridge                      |
| B-3        | `POST /Account/ForgotPasswordApi`, `POST /Account/ResetPasswordApi`, `GET /Account/LoginOptions`                                       | Forgot/reset screens, site-code login, branded login | MSW; site-code step stays off                                              |
| B-4        | The reset email links to `/Account/ResetPassword?token=…` on the new app                                                               | Reset by email                                       | Test with a hand-made link                                                 |
| B-6        | Same-origin hosting: the front web server serves the app and forwards API calls                                                        | Any shared test deployment                           | Local proxy only                                                           |
| B-5 / IC-1 | `POST /Account/SwitchBusinessUnit` so menu flags follow the selected unit                                                              | Per-unit permissions                                 | Menu of the sign-in unit; set `switchBusinessUnitOnServer: true` when live |
| B-1        | Server-side permission checks on every JSON action                                                                                     | Go-live                                              | The app hides actions by flag; that is not security                        |
| B-20       | Profile photo: `POST /Account/ProfilePhoto` (multipart, returns a `/Document/View/{key}` URL), `DELETE` to remove, and the URL in `Me` | Photos shared across devices                         | Photo kept on this device only                                             |

B-2 status (10 December 2026): written in `RetailErp` on branch `retail-erp-web`, checked against a
local backend, not deployed to the test server yet.

Test accounts we need: a full admin, a restricted user, a forced-change user and the backup operator.
