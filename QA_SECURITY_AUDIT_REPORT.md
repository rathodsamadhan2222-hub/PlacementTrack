# Placement Track — QA & Security Audit Report

## 1. Executive Summary

The source review identified gaps in login throttling, cookie deployment enforcement, URL schemes, and proxy trust. Focused changes and automated checks now cover these controls; actual public-edge TLS/proxy behavior and database-backed workflows remain unverified. No Critical or High severity vulnerability was confirmed from the reviewed source.

Final verification reran frontend lint/build and all six backend security tests successfully. A prior audit startup connected to MongoDB, but this final run did not start the database-configured server or issue database-backed requests. No dedicated test database was established without inspecting secret configuration, so account creation, CRUD, cross-account isolation, and persistence were not attempted. The health endpoint, full login/profile/session flow, CSV output, and responsive rendering remain unverified.

**Production readiness: Not established.** Focused automated checks and source review are positive, but dedicated-database functional tests and deployment-specific security verification remain outstanding.

**Status meanings:** PASS = executed and succeeded; PARTIAL = only some listed scenarios executed; SOURCE REVIEW PASS = confirmed from code without runtime execution; BLOCKED = not safely executable in this environment; NOT TESTED = not attempted.

## 2. Project Architecture Reviewed

- **Frontend:** React 19, Vite, React Router, Axios, Recharts; code is under `frontend/src`.
- **Backend:** Express 5, Mongoose, JWT, bcryptjs, Zod, Helmet, CORS, and express-rate-limit; code is under `backend/src`.
- **Security verification added after the initial audit:** Node's built-in test runner exercises the actual auth router over a local loopback server and unit-tests cookie/proxy configuration without connecting to MongoDB.
- **Authentication:** `/api/auth` routes issue a seven-day JWT in an HttpOnly cookie; `AuthProvider` restores the session using `/auth/me`.
- **Protected routing:** `/dashboard`, `/applications`, `/interviews`, `/analytics`, and `/profile` are nested under `ProtectedRoute`.
- **API routes found in source:** `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PATCH /api/auth/me`, `POST /api/auth/logout`; application CRUD at `/api/applications` and `/api/applications/:id`; interview CRUD at `/api/interviews` and `/api/interviews/:id`; `GET /api/dashboard/stats`; `GET /api/health`.
- **Persistence:** `User`, `Application`, and `Interview` are Mongoose models. User-specific filters are present in application, interview, and dashboard queries.
- **Test infrastructure:** Frontend has lint/build scripts. Backend uses Node's built-in test runner for focused security and auth-route checks; broader integration coverage remains absent.
- **Environment:** `backend/src/server.js`, controllers, and `backend/src/config/db.js` read environment variables. `.env` contents were not inspected or disclosed. The indexed configuration lookup was unavailable, so configuration conclusions come from source references only.

## 3. Testing Environment

- Working branch: `code0/c-users-sam-code0-plans-placement-track-qa-security-audit`.
- Frontend checks ran from the frontend directory through Windows Command Prompt because the PowerShell host rejected the approved `&&` syntax.
- Backend startup succeeded and logged a MongoDB connection; only the startup operation ran, with no database read/write API calls.
- The initial audit did not execute API endpoints. Follow-up tests use an ephemeral loopback Express server for invalid auth requests, login rate limiting, logout and protected-route behavior; these tests do not create accounts or connect to MongoDB.
- Production cookie options and trusted-proxy settings were verified by automated config tests, but no production deployment or real reverse-proxy topology was exercised.
- No production credentials, `.env` values, or user records were read.
- All observations below identify whether they come from executed checks or static source review.

## 4. Frontend Test Results

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| FE-001 | Static analysis | Run frontend lint | ESLint reports no issues | `npm run lint` completed with exit code 0 | PASS |
| FE-002 | Build | Create production frontend bundle | Vite build completes successfully | 711 modules transformed; build completed successfully | PASS |
| FE-003 | Authentication | Register valid data, invalid data, and duplicate email | Valid registration succeeds; invalid/duplicate inputs are rejected | Browser/API requests not run; schemas and controller behavior were source-reviewed only | BLOCKED |
| FE-004 | Authentication | Log in with valid and incorrect credentials | Valid credentials authenticate; incorrect credentials receive an auth error | No test accounts or HTTP requests were used | BLOCKED |
| FE-005 | Authentication | Logout and reload to verify session persistence | Logout clears session; a valid session survives refresh | Cookie and `AuthProvider` code were reviewed; browser execution not performed | BLOCKED |
| FE-006 | Protected routes | Visit protected page without a session | User is redirected to login after auth loading | `ProtectedRoute` checks loading and `isAuthenticated`; navigation not exercised | BLOCKED |
| FE-007 | Dashboard | Verify application/interview totals, status counts, recent applications and upcoming interviews | Displayed values match persisted user data | Dashboard uses `/dashboard/stats`; no test data or browser session available | BLOCKED |
| FE-008 | Dashboard | Verify loading, error, retry, and empty states | Requests show appropriate state and empty data renders safely | Loading/error/retry code was reviewed; no requests were executed | BLOCKED |
| FE-009 | Applications | Create, read, update, and delete application | CRUD operations persist and return correct records | UI/API behavior not exercised | BLOCKED |
| FE-010 | Applications | Search, status/type/mode filters, pagination, invalid input | Results and paging match query; invalid input is rejected | Client and server query handling were reviewed; not exercised against a server | BLOCKED |
| FE-011 | Interviews | Create, read, update, and delete interview | CRUD operations persist and return correct records | UI/API behavior not exercised | BLOCKED |
| FE-012 | Interviews | Search/filter, invalid application association, scheduling validation | Invalid association is rejected; supported filters/schedules behave correctly | Form/controller/schema code reviewed only; no request executed | BLOCKED |
| FE-013 | Analytics | Validate aggregate statistics, charts, empty state, and CSV export | Figures agree with source records; empty state and CSV are accurate | Analytics uses dashboard stats and builds an aggregate CSV in source; no data/browser export was tested | BLOCKED |
| FE-014 | Profile | Load/update name, college, and graduation year; reject invalid data; retain email | Valid fields persist; invalid fields fail; email remains unchanged | Profile UI and strict update schema reviewed; no authenticated API call performed | BLOCKED |
| FE-015 | Responsive UI | Inspect desktop, tablet, and mobile layouts | All key views remain usable at target sizes | CSS contains responsive breakpoints, but no viewport/browser rendering was run | BLOCKED |
| FE-016 | Frontend security | Check token storage and unsafe HTML rendering | JWT stays out of script-accessible storage; no unsafe HTML injection | Axios uses credentialed requests; no `localStorage`, `sessionStorage`, or `dangerouslySetInnerHTML` matches were found in reviewed frontend source | SOURCE REVIEW PASS |

## 5. Backend API Test Results

Except where noted below, API workflows were not executed. The backend security suite mounts the actual auth router on a local loopback Express server but uses invalid payloads or unauthenticated requests to avoid database access.

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| API-001 | Health | `GET /api/health` | 200 and health response structure | Server printed the health URL at startup; endpoint response was not requested | BLOCKED |
| API-002 | Auth | Register valid/invalid/duplicate payloads | 201 for valid registration; validation and duplicate errors have suitable 4xx responses | Invalid registration payload returned 400 over local loopback; valid and duplicate account cases were not attempted | PARTIAL |
| API-003 | Auth | Login invalid fields and repeated failures | Invalid fields return 400; excessive failures return 429 | Ten invalid login payloads returned 400; the next returned 429 with the configured message. Valid credentials were not tested | PASS |
| API-004 | Auth | `GET /api/auth/me` with absent, malformed, expired, and valid cookie | Unauthenticated/invalid token is rejected; valid token returns safe user data | No-cookie request returned 401; malformed, expired, and valid-token cases were not exercised | PARTIAL |
| API-005 | Auth | `PATCH /api/auth/me` valid/invalid data and attempted email change | Allowed profile data updates; invalid/unknown fields rejected | Schema/controller inspected, but no profile requests or test accounts | BLOCKED |
| API-006 | Auth | `POST /api/auth/logout` | Cookie cleared and success response returned | Local production-configured route returned 200 and a clearing Set-Cookie with Secure, HttpOnly, SameSite=Lax and Path=/; successful login/logout lifecycle not tested | PASS |
| API-007 | Applications | POST/GET collection/GET by ID/PATCH/DELETE | Correct status, response structure, persistence, invalid-input and invalid-ID handling | Routes/controllers inspected; no HTTP requests or records created | BLOCKED |
| API-008 | Interviews | POST/GET collection/GET by ID/PATCH/DELETE | Correct status, response structure, persistence, invalid-input and invalid-ID handling | Routes/controllers inspected; no HTTP requests or records created | BLOCKED |
| API-009 | Dashboard | `GET /api/dashboard/stats`, empty and populated data | Correct totals, category counts, recent applications, and upcoming interviews | Aggregation/query code reviewed; no request or database fixture | BLOCKED |
| API-010 | API security | Missing authentication and cross-user record access | Protected APIs reject unauthenticated callers and do not expose another user's records | Middleware and ownership filters reviewed statically; no adversarial requests made | BLOCKED |

## 6. Authentication Test Results

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| AUTH-001 | Password storage | Review password hashing and default query selection | Password is hashed and not returned by user queries | Registration calls bcrypt hash at cost 12; User schema excludes `passwordHash` by default (source only) | SOURCE REVIEW PASS |
| AUTH-002 | JWT | Review signing and expiration configuration | Token is signed with configured secret and expires | `jwt.sign` uses `JWT_SECRET` and `expiresIn: "7d"`; middleware calls `jwt.verify` (source only) | SOURCE REVIEW PASS |
| AUTH-003 | Secret configuration | Review missing-secret guards | Missing secret is handled safely | Registration/login/auth middleware check `JWT_SECRET`; missing-secret runtime scenario not run | SOURCE REVIEW PASS |
| AUTH-004 | Cookie attributes | Verify production HttpOnly, Secure, SameSite and path settings | Production cookies are Secure, HttpOnly, SameSite=Lax, path `/` | Config test passed; local logout response under production env included Secure, HttpOnly, SameSite=Lax and Path=/. Login/register cookie response and deployed browser headers not tested | PASS |
| AUTH-005 | Session lifecycle | Register/login/logout/refresh and expired/malformed JWT behavior | Session persistence and rejection/clearing work as specified | Static code review only; functional session lifecycle not executed | BLOCKED |
| AUTH-006 | Abuse controls | Repeated login attempts | Authentication endpoint applies its own limit and returns 429 without limiting registration | Local integration test confirmed 10 invalid attempts return 400, the next returns 429, and invalid registration still returns 400 | PASS |

## 7. Authorization Test Results

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| AUTHZ-001 | Application ownership | Review read/update/delete ownership queries | Not found or denied; no record disclosure or mutation | Controller queries include `_id` and `userId: req.userId` (source only) | SOURCE REVIEW PASS |
| AUTHZ-002 | Interview ownership | Review read/update/delete ownership queries | Not found or denied; no record disclosure or mutation | Controller queries include `_id` and `userId: req.userId` (source only) | SOURCE REVIEW PASS |
| AUTHZ-003 | Interview association | Review interview/application association check | Other user's application association rejected | Controller lookup includes application ID and authenticated `userId` (source only) | SOURCE REVIEW PASS |
| AUTHZ-004 | Dashboard isolation | Review dashboard user filtering | Only authenticated user's counts and records are returned | Dashboard queries match authenticated ObjectId (source only) | SOURCE REVIEW PASS |
| AUTHZ-005 | Runtime IDOR | Exercise cross-user read/update/delete against isolated accounts | Second account cannot access first account's records | No isolated accounts or API calls were used | BLOCKED |
| AUTHZ-006 | Route protection | Call protected `/api/auth/me` without cookie; inspect application/interview/dashboard guards | 401 for unauthenticated request; remaining API routes are protected | `/auth/me` returned 401; application/interview/dashboard guards were source-reviewed only | PARTIAL |

## 8. Database Test Results

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| DB-001 | User schema | Required fields, types, defaults, unique email, timestamps, password exclusion | Schema enforces account constraints and does not expose hashes by default | `User` schema declares required name/email/hash, unique email, default profile fields, timestamps, `select: false` for hash (source only) | SOURCE REVIEW PASS |
| DB-002 | Application schema | Required fields, enums, defaults, timestamps, ownership, indexes | Records are constrained and user/date lookups indexed | Schema declares owner reference, required fields/enums/defaults/timestamps and indexes on `userId` and `userId/appliedAt` (source only) | SOURCE REVIEW PASS |
| DB-003 | Interview schema | Required fields, enums, defaults, timestamps, references and indexes | Records are constrained and schedule/application lookups indexed | Schema declares owner/application references, required fields/enums/defaults/timestamps and two indexes (source only) | SOURCE REVIEW PASS |
| DB-004 | Referential integrity | Delete an application with linked interviews | Orphan references are prevented or handled | No cascade/transaction behavior was found in reviewed controllers; semantics were not runtime-tested | NOT TESTED |
| DB-005 | Persistence | Create, reload, update, and delete isolated test records | Own test records persist correctly and are removed after testing | No dedicated test database was established; no test records were created. Existing `MONGODB_URI` was not inspected or used for writes | BLOCKED |
| DB-006 | User isolation | Query collections and dashboard as separate users | No cross-user records appear | Source filters were reviewed, but two test accounts were unavailable without a dedicated test database | BLOCKED |

## 9. Security Audit Findings

No Critical or High issue was confirmed. Finding statuses distinguish observed code conditions from impacts that depend on deployment/browser behavior.

### SEC-001 — Login throttling is IP-based and process-local

- **Severity:** Medium
- **Affected location:** `backend/src/routes/authRoutes.js:17-33`
- **Evidence:** A dedicated 10-attempt/15-minute limiter is applied only to `POST /login`; successful responses are skipped. The default key uses Express's observed IP and the built-in store is in-memory.
- **Reproduction steps:** The automated local loopback test sent ten invalid login requests (400), then another (429). An invalid registration request after the limit still returned 400.
- **Potential impact:** Distributed IPs or multiple backend instances can bypass or fragment the limit because there is no account-aware key or shared store. No credential attack was run.
- **Remediation applied:** Login-specific rate limiting; registration and unrelated APIs do not use this limiter.
- **Recommended remediation:** Configure a shared rate-limit store for multiple instances and monitor authentication failures. Avoid permanent account lockout.

### SEC-002 — Application URL protocol validation (remediated)

- **Severity:** Low (conditional; unsafe execution not demonstrated)
- **Affected location:** `backend/src/validators/applicationSchemas.js:61-65`; `frontend/src/pages/Applications.jsx:740-742`
- **Evidence:** Before remediation, Zod `.url()` validated URL syntax without an explicit protocol allowlist. The frontend form separately checks for `http(s)://`, but a direct API client could bypass that UI check. The link uses React's normal `href` handling and `rel="noreferrer"`; no browser execution test was conducted. This audit therefore does **not** claim a confirmed XSS vulnerability.
- **Reproduction conditions:** An authenticated user submits a non-HTTP(S) URL directly to the API, then opens the corresponding record in a browser. Whether any URL executes depends on React/browser behavior and was not tested.
- **Potential impact:** Unsafe navigation or script-scheme handling for the record owner if the browser permits it. Cross-user exposure was not evidenced because application queries are owner-scoped.
- **Remediation applied:** Server-side application create/update validation now requires a valid HTTP(S) URL. The existing frontend form check was already limited to HTTP(S); browser navigation behavior remains untested.

### SEC-003 — Production cookie security depends on HTTPS deployment configuration

- **Severity:** Medium (deployment-dependent; not verified in the deployed environment)
- **Affected location:** `backend/src/config/securityConfig.js`; `backend/src/server.js` production configuration
- **Evidence:** Cookie set/clear use shared options preserving HttpOnly, SameSite=Lax and path `/`; Secure is true in production or with an HTTPS `CLIENT_URL`. Production startup rejects missing or non-HTTPS `CLIENT_URL`.
- **Reproduction steps:** Automated config tests verified production cookie options remain Secure even when given an HTTP client URL and that production client-origin parsing rejects HTTP. A local production-configured logout response included Secure, HttpOnly, SameSite=Lax and Path=/.
- **Potential impact:** Misconfigured TLS termination or a deployment bypassing required production settings could still expose sessions; actual deployed login/register headers and public endpoints were not tested.
- **Remediation applied:** Shared cookie configuration, production HTTPS origin validation, and deployment instructions in README.
- **Recommended remediation:** Keep TLS enforced at the public edge and verify deployed `Set-Cookie` headers.

### SEC-004 — Reverse-proxy trust is opt-in and hop-count based

- **Severity:** Medium (deployment-dependent; proxy presence/configuration unverified)
- **Affected location:** `backend/src/config/securityConfig.js`; `backend/src/server.js`
- **Evidence:** Express trust proxy remains disabled when `TRUST_PROXY_HOPS` is unset. When configured, only integer hop counts 1–10 are accepted; the server sets that numeric hop count before rate limiters run. Other values fail startup.
- **Reproduction steps:** Automated tests verified Express defaults to `false`, unset configuration leaves it false, `"2"` sets a value of 2, and invalid/zero/out-of-range values are rejected. A loopback request also showed an `X-Forwarded-For` value is ignored by default and used after configuring one trusted hop.
- **Potential impact:** An incorrect hop count for the actual proxy chain can still cause client-IP misidentification or trust an untrusted forwarding hop.
- **Remediation applied:** Opt-in validated `TRUST_PROXY_HOPS` and deployment guidance documenting the requirement for a known, consistent proxy chain and sanitized forwarding headers.
- **Recommended remediation:** Set this only after confirming topology and that the edge proxy removes or overwrites client-supplied forwarding headers.

### SEC-005 — Production transport security is enforced at the deployment edge

- **Severity:** Medium (conditional; public edge configuration was not available)
- **Affected location:** `backend/src/server.js:156`
- **Evidence:** The application uses `app.listen` and does not itself terminate TLS or redirect/reject HTTP. Production requires an HTTPS `CLIENT_URL`, and README now requires TLS termination plus HTTP redirect/rejection at the public edge.
- **Reproduction steps:** If a production edge accepts plaintext HTTP to API routes, submit a login request over HTTP and observe that the request body traverses that connection unencrypted. No public deployment or HTTP request was tested.
- **Potential impact:** Credentials or session-bearing traffic could be observed by a network attacker if plaintext HTTP reaches the application.
- **Recommended remediation:** Ensure the public edge redirects or rejects HTTP and that the backend is reachable only over a trusted private network. Verify this in deployment-level TLS tests.

### Security controls observed in source

- Passwords are hashed using bcryptjs with cost 12; password hash is excluded from default User queries.
- JWTs use the configured secret and a seven-day expiration; missing `JWT_SECRET` is checked in auth code paths.
- Authentication uses an HttpOnly cookie with SameSite=Lax; `Secure` is conditional as described above.
- Failed login attempts are rate-limited to 10 per 15 minutes per observed IP; successful responses are excluded. The limiter is process-local.
- Express proxy trust stays disabled by default; `TRUST_PROXY_HOPS` enables a validated numeric hop count from 1 through 10.
- Helmet is enabled; CORS allows the configured client origin with credentials; JSON bodies are limited to 10 KB.
- Zod schemas validate and mostly use strict object shapes; application search escapes regex metacharacters.
- Application/interview CRUD and dashboard queries are scoped to authenticated user IDs in source.
- No client-side token storage or unsafe HTML injection sink was found in the reviewed frontend source.
- No production/external runtime probing, penetration testing, or dependency vulnerability scan was performed. Local loopback tests were limited to auth input validation, login throttling, logout, and missing-cookie protection.

## 10. Performance Observations

- The dashboard runs independent counts, aggregates, and list queries concurrently with `Promise.all`; application and interview indexes support key user/date lookups.
- Interview collection retrieval has no pagination or result cap, so very large histories may increase response time and memory use.
- Frontend routes are lazy-loaded. The production build includes an icon SVG asset of about 1.24 MB and a separate chart chunk of about 374 KB before gzip; these are possible download-size optimization areas, not measured runtime regressions.
- No load, latency, profiling, or database query-plan tests were run.

## 11. Bugs and Defects

- **Test coverage limitation:** a Node built-in test suite now covers security configuration and selected auth-route behavior, but it does not exercise valid authentication against a database or application/interview CRUD.
- **Code-review maintainability concern:** Dashboard contains a fetch helper and a separate initial-load request implementation with duplicated response/error handling. No user-visible defect was established.
- **Unverified potential behavior:** deployed cookie headers and actual reverse-proxy IP behavior remain unverified; see SEC-003 and SEC-004.
- No frontend lint or build defect was found.

## 12. Risk Classification

| Finding ID | Severity | Confidence / Evidence | Risk |
|---|---|---|---|
| SEC-001 | Medium | High confidence; focused in-memory per-IP limiter applied; account-aware and distributed behavior unverified | Reduced login abuse window; deployment-scale coverage still needs confirmation |
| SEC-002 | Low | Server URL protocol allowlist applied; browser navigation behavior unverified | Unsafe non-HTTP(S) application links rejected server-side |
| SEC-003 | Medium | HTTPS-derived cookie protection and production HTTPS URL guard applied; runtime headers unverified | Cookie Secure behavior now follows production/HTTPS configuration |
| SEC-004 | Medium | Trust is disabled by default; validated numeric hop setting tested; real proxy topology unknown | Incorrect deployment hop count may misidentify client IPs |
| SEC-005 | Medium | HTTPS transport requirement documented; public edge configuration not tested | Plaintext HTTP exposure remains possible if the edge is misconfigured |
| QA-001 | Informational | Focused built-in tests added; broader functional/DB coverage remains absent | Core feature regressions still need isolated integration tests |

## 13. Recommended Fixes

1. Use a shared limiter store for multiple instances and assess whether an account-aware key is appropriate.
2. Verify production cookie headers and HTTPS termination in deployment tests.
3. Configure `TRUST_PROXY_HOPS` only after confirming the production topology and sanitized forwarding headers.
4. Extend backend integration coverage to valid authentication, ownership isolation, and CRUD using an isolated test database.
5. Add pagination or a documented maximum for interview collection retrieval if histories can grow without bound.
6. Remove duplicated dashboard request logic after confirming behavior with focused tests.

## 14. Regression Test Results

| Test ID | Feature | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| REG-001 | Frontend lint | Run `cd frontend && npm run lint` before and after security changes | No lint errors | Both runs completed with exit code 0 | PASS |
| REG-002 | Frontend build | Run `cd frontend && npm run build` before and after security changes | Production build completes | Both Vite builds succeeded; 711 modules transformed | PASS |
| REG-003 | Backend startup | Run `cd backend && npm start` before and after security changes | Backend connects and listens | Each startup reported MongoDB connected and server listening on port 5000 | PASS |
| REG-004 | Backend security tests | Run `cd backend && npm test` in final verification | Login limiter, cookie, proxy, URL validation and auth regression checks pass | 6 tests passed, 0 failed, including 429 throttling, registration isolation, logout attributes, no-cookie `/me`, cookie options and proxy defaults/forwarded-IP behavior | PASS |
| REG-005 | API health | Request `/api/health` after startup | 200 response with expected structure | No request was made; only startup log was observed | BLOCKED |
| REG-006 | Existing features | Exercise all routes and workflows after checks | No regressions in auth and feature behavior | Limited auth route regression tests ran; valid login/session and browser/API feature workflows were not run | NOT TESTED |
| REG-007 | Data integrity | Confirm existing user data remained intact | No existing records changed | No data mutation requests were made; records were not inspected, so integrity was not independently verified | NOT TESTED |

## 15. Final Production Readiness Assessment

**Assessment: Not ready to certify for production based on this audit alone.** Final backend tests (6/6), frontend lint and production build passed. No dedicated test database was available without accessing secret configuration, so valid registration/login, profile persistence, CRUD, two-account isolation, dashboard data, and database persistence were not attempted. The health endpoint, expired/malformed JWT cases, and browser behavior remain unverified. Complete isolated staging API/browser tests and verify HTTPS/proxy deployment settings before treating this audit as a production-readiness sign-off.
