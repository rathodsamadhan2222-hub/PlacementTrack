# Applications Runtime QA Report

**Run date:** 2026-12-20
**Scope:** Non-mutating API runtime smoke checks only

## Executed checks

| Check | Result | Evidence |
|---|---|---|
| Backend startup and MongoDB connectivity | PASS | `npm --prefix backend run start` reported MongoDB connected and the API listening on port 5000. No environment values were displayed. |
| Health endpoint | PASS | `GET /api/health` returned HTTP 200 and `{"success":true,"message":"Placement Track API is running!","timestamp":"2026-12-19T21:51:43.535Z"}`. |
| Applications list requires authentication | PASS | Unauthenticated `GET /api/applications` returned HTTP 401 with `{"success":false,"message":"Authentication required. Please log in."}`. |
| Applications create requires authentication | PASS | Unauthenticated `POST /api/applications` with `{}` returned HTTP 401 with the same authentication-required response. The request did not reach application validation or create a record. |
| Backend shutdown after smoke checks | PASS | The temporary backend process was stopped after the checks. |

Smoke command executed:

```text
node -e "const tests=[['health','http://localhost:5000/api/health'],['protected-list','http://localhost:5000/api/applications'],['protected-create','http://localhost:5000/api/applications']]; Promise.all(tests.map(async ([name,url])=>{const response=await fetch(url,{method:name==='protected-create'?'POST':'GET',headers:{'Content-Type':'application/json'},...(name==='protected-create'?{body:JSON.stringify({})}:{})});const text=await response.text();console.log(JSON.stringify({name,status:response.status,body:text}));})).catch(error=>{console.error(error.message);process.exitCode=1;});"
```
### Backend automated tests

- Test runner: Node.js built-in test runner.
- Test file: `backend/test/security.test.js`.
- Command: `npm test`.
- Result: 6 passed, 0 failed.
- Coverage: HTTPS configuration, production cookie attributes,
  application URL protocols, trusted proxy configuration,
  forwarded IP resolution, and login rate limiting.

These tests do not establish database-backed CRUD,
valid login/session persistence, or browser functionality.

## Blocked / not tested

| Test | Status | Reason |
|---|---|---|
| Valid application creation and MongoDB persistence | BLOCKED | No authenticated QA cookie/session was available. No application was created. |
| Invalid or missing-field validation response | NOT TESTED | The only POST was unauthenticated and was correctly rejected by auth middleware before validation. |
| Edit and persistence | BLOCKED | Requires an authenticated QA session and a dedicated test record. |
| Delete dedicated QA record | BLOCKED | No test record was created; no existing data was deleted. |
| Company/role search | BLOCKED | Requires authenticated list access and test data. |
| Status filter | BLOCKED | Requires authenticated list access and test data. |
| Pagination/page navigation | NOT TESTED | No browser automation is installed/configured and no multi-page dataset was used. |
| Browser UI loading states and duplicate request behavior | NOT TESTED | No browser automation is installed/configured. |
| Date display and timezone behavior in the UI | NOT TESTED | No browser runtime was available to exercise the UI. |
| Authenticated API error handling | NOT TESTED | No authenticated session was available to trigger application validation or persistence errors. |
| Dashboard statistics against modified records | NOT TESTED | No application records were changed. |

Database safety deviation:
The backend startup used its configured MONGODB_URI and successfully
connected to MongoDB. The database target was not independently
verified as a dedicated QA database. No CRUD requests were executed
and no application records were intentionally created, modified,
or deleted. Further database-backed testing is prohibited until
an isolated QA database is configured.

## Limitations and remaining issues

## Limitations and Remaining Issues

- Backend health and authentication boundaries were verified through actual HTTP responses.
- Six backend security tests passed using Node.js's built-in test runner (`backend/test/security.test.js`).
- MongoDB connectivity was observed during startup, but the database target was not independently verified as a dedicated QA database.
- No database-backed CRUD or persistence tests were executed.
- No browser automation suite is currently configured. Browser workflows, responsive layouts, pagination, and UI behavior remain untested.
- Valid login, authenticated application CRUD, interview CRUD, and cross-account runtime authorization remain unverified.
- No application records were intentionally created, modified, or deleted during the reported smoke checks.
- No credentials or environment-variable values were included in this report.

### Database Safety Deviation

The backend was started using its configured `MONGODB_URI` and successfully connected to MongoDB. The database target was not independently verified as an isolated QA database. No CRUD requests were executed. Further database-backed testing must use a positively identified dedicated test database.