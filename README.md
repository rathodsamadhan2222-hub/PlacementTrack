# Placement Track

Placement Track is a student placement-management application for organizing
job applications, interviews, and placement progress in one workspace.

## Project Overview

Students often track applications and interview stages across spreadsheets,
email, and notes. Placement Track brings those records together so students
can review opportunities, follow application status, and see an overview of
their placement activity.

The project has a React single-page frontend and an Express REST API backed by
MongoDB.

## Features

Features below are based on the checked-in frontend and backend source.

- **Authentication and sessions:** Registration and login issue a JWT in an
  HttpOnly cookie. The frontend restores the current session through the
  authenticated profile endpoint and protects workspace routes.
- **Dashboard and statistics:** Per-student application and interview totals,
  application status counts, interview result counts, recent applications,
  and upcoming interviews.
- **Job application management:** Create, list, view, update, and delete
  applications. Listing supports server-side company/role search, status,
  job-type and work-mode filters, and page/limit pagination.
- **Interview management:** Create, list, view, update, and delete interview
  records associated with the authenticated student's applications.
- **Analytics and CSV export:** Visual application-status and interview-result
  summaries, plus a downloadable CSV analytics summary containing aggregate
  counts, status percentages, and the displayed student name.
- **Profile:** View and update name, college, and graduation year. No separate
  general-purpose settings page is implemented.

## Technology Stack

| Area | Technologies |
|---|---|
| Database and ODM | MongoDB, Mongoose |
| Backend | Node.js, Express 5 |
| Validation and authentication | Zod, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, cookie-parser |
| Backend middleware | Helmet, CORS, `express-rate-limit`, dotenv |
| Frontend | React 19, Vite |
| Client routing and requests | React Router, Axios |
| Charts and icons | Recharts, Boxicons, Lucide React |
| Styling | Project CSS and CSS variables |

Dependency versions are declared in `backend/package.json` and
`frontend/package.json`.

## Architecture

The frontend runs as a separate Vite development server and sends credentialed
JSON requests to the Express API. The API validates request data, checks the
JWT cookie on protected routes, applies user ownership filters in its
controllers, and reads or writes MongoDB through Mongoose models.

```mermaid
flowchart LR
    Browser["Student browser<br/>React application"]
    Router["React Router<br/>Protected workspace routes"]
    ClientAPI["Axios API client<br/>withCredentials"]
    API["Express REST API"]
    Auth["JWT cookie authentication<br/>auth middleware"]
    Controllers["Route controllers<br/>Zod validation and ownership checks"]
    Models["Mongoose models<br/>User, Application, Interview"]
    Mongo[("MongoDB")]

    Browser --> Router
    Router --> ClientAPI
    ClientAPI -->|"JSON + HttpOnly cookie"| API
    API --> Auth
    Auth --> Controllers
    Controllers --> Models
    Models --> Mongo

    subgraph Groups["API route groups"]
      AuthRoutes["/api/auth"]
      ApplicationRoutes["/api/applications"]
      InterviewRoutes["/api/interviews"]
      DashboardRoutes["/api/dashboard"]
      HealthRoute["/api/health"]
    end
    API --- Groups
```

### Repository layout

```text
.
├── backend/
│   ├── src/
│   │   ├── config/          # Database and security configuration
│   │   ├── controllers/     # Auth, application, interview, dashboard handlers
│   │   ├── middleware/     # JWT cookie authentication
│   │   ├── models/         # Mongoose schemas
│   │   ├── routes/         # Express route groups
│   │   ├── validators/     # Zod request schemas
│   │   └── server.js
│   ├── test/
│   │   └── security.test.js
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/        # Authentication context
│   │   ├── layouts/
│   │   ├── pages/          # Dashboard, applications, interviews, analytics, profile
│   │   ├── routes/         # Protected route
│   │   ├── services/       # Axios API client
│   │   └── styles/
│   └── package.json
├── QA_REPORT.md
├── QA_SECURITY_AUDIT_REPORT.md
└── README.md
```

### Main API route groups

All API routes use the `/api` prefix.

| Route group | Endpoints | Purpose |
|---|---|---|
| `/api/auth` | `POST /register`, `POST /login`, `GET /me`, `PATCH /me`, `POST /logout` | Account registration, login, current profile, profile update, and logout |
| `/api/applications` | `GET` and `POST /`; `GET`, `PATCH`, and `DELETE /:id` | Authenticated application CRUD |
| `/api/interviews` | `GET` and `POST /`; `GET`, `PATCH`, and `DELETE /:id` | Authenticated interview CRUD |
| `/api/dashboard` | `GET /stats` | Dashboard and analytics data |
| `/api/health` | `GET /` | API health response |

The application and interview route groups, dashboard statistics, and
`/api/auth/me` require the authentication cookie. Registration, login, logout,
and health-check routes do not use that route-level middleware.

## Installation and Setup

### Prerequisites

- Node.js and npm compatible with the versions used by the installed project
  dependencies.
- A MongoDB deployment or local MongoDB instance and its connection URI.
- A terminal in the repository root.

### 1. Configure the backend

Install backend dependencies:

```bash
cd backend
npm install
```

Create `backend/.env` locally. The following are placeholder values only;
replace them with your own development configuration and never commit real
credentials:

```dotenv
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=<generate-a-long-random-secret>
PORT=5000
CLIENT_URL=http://localhost:5173
NODE_ENV=development
# TRUST_PROXY_HOPS=2
```

`MONGODB_URI` and `JWT_SECRET` are needed for database connection and
authentication. In development, the server defaults `CLIENT_URL` to
`http://localhost:5173` and `PORT` to `5000` when unset. `TRUST_PROXY_HOPS` is
optional and should remain unset for direct local access. Its production use
is described under [Security Configuration](#security-configuration).

### 2. Configure the frontend

Install frontend dependencies:

```bash
cd frontend
npm install
```

The API client defaults to `http://localhost:5000/api`. If you need a
different backend address, set the Vite variable in a local
`frontend/.env.local` file:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Only the variable name is read by the frontend. Do not put server secrets in
Vite environment files; values exposed to frontend code are not private.

## Running the Application

Run each command from the repository root in a separate terminal.

Start the backend:

```bash
npm --prefix backend run dev
```

Start the frontend:

```bash
npm --prefix frontend run dev
```

Local development URLs:

| Service | URL |
|---|---|
| Frontend | `http://localhost:5173` |
| Backend API base | `http://localhost:5000/api` |
| Backend health check | `http://localhost:5000/api/health` |

The backend `start` script runs `node src/server.js`; `dev` runs the same
server through Nodemon.

## Testing and Quality

### Backend tests

Run the backend Node.js built-in test suite:

```bash
npm --prefix backend test
```

The checked-in `backend/test/security.test.js` contains six security-focused
tests covering production HTTPS-origin requirements, production cookie
attributes, HTTP(S)-only application URL validation, trusted-proxy settings
and forwarded-IP behavior, and login rate limiting with auth-route behavior.
These are not a full application integration suite and do not verify
database-backed CRUD or browser workflows.

### Frontend checks

Run ESLint:

```bash
npm --prefix frontend run lint
```

Build the production frontend bundle:

```bash
npm --prefix frontend run build
```

The repository's existing QA records document successful frontend lint/build
and six passing backend security tests. During this README update, the backend
test command was run; its actual result is reported separately in the task
completion and should not be inferred from earlier recorded checks.

**Authenticated database-backed application CRUD, persistence verification,
and browser workflows remain unverified.** See
[`QA_REPORT.md`](QA_REPORT.md) for runtime smoke-check outcomes and
[`QA_SECURITY_AUDIT_REPORT.md`](QA_SECURITY_AUDIT_REPORT.md) for the source
review, focused security-test results, and remaining limitations.


## Screenshots and Demonstration

### Landing Page
![Landing Page](screenshots/LandingPage.png.png)

![Landing Page 2](screenshots/LandingPage2.png.png)

![Landing Page 3](screenshots/LandingPage3.png.png)

### Dashboard
![Dashboard](screenshots/Dashboard.png.png)

### Applications
![Applications](screenshots/Application.png.png)

![Application Status](screenshots/Application%20Status.png.png)

### Interviews
![Interviews](screenshots/Interview.png.png)

### Analytics and Reports
![Analytics and Reports](screenshots/Analytics%26Report.png.png)

Live demonstration: Pending deployment.


## AI Development Experience — Code0

Code0 assisted with investigation, implementation, and documentation. The
outcomes below distinguish code/source checks and local tests from workflows
that still need an isolated QA environment.

| Activity | Code0 assistance | Independent check and observed outcome | Remaining limitations |
|---|---|---|---|
| Applications component refactoring and API handling | Consolidated application-list request handling, aligned parsing to the backend response, and improved validation/success feedback and date handling. | Source routes/controllers confirm `POST`, `GET`, `PATCH`, and `DELETE`, owner scoping, and server-side query filters. Frontend lint and production build are recorded as passing in the QA/security report. | Authenticated create/update/delete, database persistence, and UI interaction were not exercised end to end. |
| Security review and vulnerability identification | Reviewed application/authentication source and recorded security findings, evidence, and remediation guidance. | `QA_SECURITY_AUDIT_REPORT.md` records no confirmed Critical or High issue in the reviewed source and identifies conditional/deployment-dependent risks, including process-local rate limiting and TLS/proxy configuration. | This was not a penetration test, dependency scan, or production audit. Deployed behavior remains unverified. |
| Login rate limiting and authentication security | Added/checked login-specific throttling and associated auth protections. | Six backend security tests are recorded; they cover ten invalid login attempts followed by a `429`, no limiter on registration, and protected-route behavior. Password hashing and seven-day JWT configuration were confirmed in source. | No valid credential login/session lifecycle was tested; the limiter store is process-local and IP-based. |
| Secure cookies and trusted-proxy configuration | Assisted with cookie options, production HTTPS origin validation, and opt-in proxy hop configuration. | Source and the six-test suite cover `HttpOnly`, `Secure`, `SameSite=Lax`, path `/`, HTTPS origin requirements, default-disabled proxy trust, and configured forwarded-IP resolution. | Real edge TLS, cookie delivery in deployed browsers, proxy topology, and forwarded-header sanitization have not been verified in a deployment. |
| Automated security tests, runtime smoke testing, and QA documentation | Assisted with focused security tests and documented the runtime smoke results and limitations. | The backend test suite has six passing tests recorded. Runtime smoke checks observed health `200`, unauthenticated application list/create `401`, and successful backend startup/MongoDB connection; `QA_REPORT.md` records exact responses. | Runtime smoke checks did not authenticate or alter records. No CRUD persistence, browser automation, or deployed TLS/proxy test was performed. |

## Security Configuration

The backend includes application-level security controls, but deployment
security depends on how the service is exposed.

- **Login rate limit:** `POST /api/auth/login` allows up to 10 unsuccessful
  attempts per observed client IP in a 15-minute window. Successful requests
  are skipped. The built-in limiter store is process-local; multiple backend
  instances need a shared store if the limit must apply across the deployment.
- **Global API rate limit:** The `/api` route group is limited to 100 requests
  per client IP in a 15-minute window by the configured in-memory
  `express-rate-limit` middleware.
- **JWT and cookies:** The JWT is delivered in an HttpOnly cookie and has a
  seven-day expiration. Cookie options use `SameSite=Lax` and `Path=/`.
  `Secure` is enabled in production or when `CLIENT_URL` uses HTTPS.
- **HTTPS:** Production requires `CLIENT_URL` to be a valid HTTPS origin.
  Express does not terminate TLS; configure the public edge to redirect or
  reject plaintext HTTP and make the backend reachable only through a trusted
  network path. Verify these requirements in the deployment itself.
- **Trusted proxy:** Express proxy trust is disabled by default.
  `TRUST_PROXY_HOPS` optionally accepts an integer from 1 to 10. Set it only
  when the exact, consistent proxy chain is known. Configure the edge proxy
  to remove or overwrite client-supplied forwarding headers; an incorrect hop
  count can cause rate limits to use an untrusted or incorrect client IP.

The security controls above do not establish that a deployment is secure.
Review [`QA_SECURITY_AUDIT_REPORT.md`](QA_SECURITY_AUDIT_REPORT.md) and verify
the production edge, cookie headers, proxy topology, and any shared rate-limit
store requirements before deployment.

## Known Limitations

- Authenticated application create/update/delete and database persistence have
  not been verified end to end.
- Browser workflows, responsive behavior, loading/error states, and UI
  date/timezone behavior have not been exercised with browser automation.
- The runtime smoke check verified API health and rejection of unauthenticated
  application requests only; it did not test successful authentication or
  CRUD.
- MongoDB connection success during startup does not prove that records were
  written, read, or isolated correctly.
- Production TLS termination, cookie behavior in deployed browsers, trusted
  proxy configuration, and real forwarded-header handling remain unverified.
- The current backend tests focus on security controls and authentication
  route edge cases; they do not replace isolated integration tests against a
  dedicated QA database.

## Project Status and Author Information

**Status:** Active development; key security controls have focused automated
coverage, while authenticated database-backed feature workflows and deployed
security behavior still require verification. The project is not represented
as deployed or production-certified.

**Author:** Samadhan Rathod
**Organization:** Frigga Cloud Labs submission context; project ownership or
employment affiliation is not inferred by this README.
