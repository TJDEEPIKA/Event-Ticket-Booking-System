# Evently — Event Ticket Booking System

Evently is a responsive event discovery and ticket booking application. Visitors can browse and filter upcoming events, register or log in, reserve tickets, and manage their bookings. Administrators can create and maintain events, add seats, and review bookings.

## Problem statement

Event listings and ticket reservations often live in separate places. Evently provides one application for discovering events and making a booking, while keeping seat inventory consistent when several people book at the same time.

## Objectives and features

- Register and log in with bcrypt password hashing and signed JWTs.
- Assign public registrations the `USER` role; provision administrators through a private setup command.
- Browse upcoming events and search by name, venue, category, date range, and ticket price.
- Create, edit, delete, and add seats to events as an administrator.
- Book tickets with a price snapshot and transactionally update seat inventory.
- View personal bookings and cancel eligible bookings, restoring seats exactly once.
- Use responsive pages for the landing page, event search, event detail and booking, authentication, personal bookings, and administration.
- Enforce ownership and role checks in the API, independent of frontend route visibility.

## Technology stack

| Area | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Tailwind CSS, Axios, Context API |
| Backend | Node.js, Express, JWT, bcryptjs (bcrypt algorithm), express-validator |
| Database | MongoDB, Mongoose |
| Tests | Jest, Supertest, mongodb-memory-server, Vitest, React Testing Library |
| Deployment configuration | Render blueprint, Vercel SPA rewrite, MongoDB Atlas connection string |

## Architecture

The frontend calls a centralized Axios client. React Context stores the authenticated user's display state; the JWT is stored in browser local storage and attached to API requests. Backend middleware verifies the token and fetches the current user from MongoDB, so a stale role claim in a token cannot grant administrator access.

Express routes validate inputs and call controllers. Controllers translate HTTP requests and responses; services implement event, authentication, booking, and cancellation rules. Mongoose models define persistence and indexes. Booking and cancellation use MongoDB transactions and conditional seat updates. This requires a MongoDB replica set, including for local development.

## Database design

- **User**: name, normalized unique email, password hash, role, timestamps. Password hashes are excluded from ordinary model queries.
- **Event**: unique uppercase event code, name, venue, category, start time, price, available seats, description, timestamps. Indexes support code uniqueness, date/category lookup, venue lookup, and price lookup.
- **Booking**: references one user and one event; stores ticket quantity, ticket price at booking, total price, status, cancellation time, and timestamps.

A user and an event can each have many bookings. Each booking links one user to one event. Its stored price is a snapshot, so later event price changes do not change past bookings.

## Repository structure

```text
backend/
  src/
    config/             MongoDB connection
    controllers/        HTTP request handlers
    middleware/         Authentication, authorization, validation, errors
    models/             User, Event, Booking schemas
    routes/             REST endpoint definitions
    scripts/            Private administrator provisioning
    services/           Business rules and database operations
    validators/         Request validation rules
  tests/                Jest and Supertest unit/integration tests
frontend/
  src/
    components/         Event cards and route guards
    context/            Authentication context
    hooks/              Shared authentication hook
    layouts/            Global navigation and page shell
    pages/              Landing, events, booking, account, and admin pages
    routes/             Application route table
    services/           Centralized Axios API client
    styles/             Responsive application styles
    test/               Vitest and React Testing Library tests
prompts/                Original assessment prompt supplied for this work
```

## Prerequisites

- Node.js 20 or later and npm.
- MongoDB running as a replica set locally, or a MongoDB Atlas cluster.
- Git for version control.

Transactions need a replica set. For a local MongoDB installation, start `mongod` with a replica-set name, then initialize it once from `mongosh`:

```javascript
rs.initiate()
```

If your local replica set has a different name, use it in `MONGODB_URI`.

## Install and configure

From the repository root:

```powershell
npm.cmd install
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Set the following values in `backend/.env`:

| Variable | Purpose |
|---|---|
| `PORT` | API port (defaults to 5000) |
| `MONGODB_URI` | Replica-set or Atlas connection string |
| `JWT_SECRET` | Long, random secret kept only on the server |
| `JWT_EXPIRES_IN` | JWT lifetime, such as `1d` |
| `CLIENT_ORIGIN` | Frontend origin allowed by CORS |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Temporary values for private admin provisioning; never use a committed real password |

Set `VITE_API_URL` in `frontend/.env` to `http://localhost:5000/api` for local work. Frontend variables are public at build time; do not put secrets in them.

To email members a booking confirmation, configure the SMTP settings in `backend/.env`: `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASSWORD`, and `MAIL_FROM`. `EVENT_TIMEZONE` controls the event time shown in the email and defaults to `Asia/Kolkata`. If SMTP is not configured or delivery fails, the booking still succeeds and the booking page explains the email status.

## Run locally

```powershell
npm.cmd run dev
```

Vite serves the frontend at `http://localhost:5173`; the API listens at `http://localhost:5000`. The server connects to MongoDB before it starts accepting requests.

Provision the first administrator privately after configuring the backend environment:

```powershell
npm.cmd run create-admin --workspace backend
```

This command reads `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and optionally `ADMIN_NAME` from the backend environment. The public registration endpoint never accepts an administrator role.

Administrators sign in separately at `http://localhost:5173/admin/login`. Successful admin authentication opens `/admin/dashboard`; the admin dashboard is protected by role checks in both the frontend and API.

## API overview

All endpoints return JSON except successful event deletion (`204 No Content`). Protected endpoints use `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Create a user account |
| `POST` | `/api/auth/login` | Public (user account only) | Authenticate a standard user and receive a JWT |
| `POST` | `/api/auth/admin/login` | Public (provisioned admin only) | Authenticate an administrator and receive a JWT |
| `GET` | `/api/auth/me` | Signed-in | Return the current user |
| `GET` | `/api/events` | Public | List upcoming events |
| `GET` | `/api/events/search` | Public | Filter upcoming events |
| `GET` | `/api/events/:id` | Public | Event details, including started events |
| `POST` | `/api/events` | Admin | Create an event |
| `PUT` | `/api/events/:id` | Admin | Update an event |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add seats |
| `POST` | `/api/events/:id/book` | Signed-in | Book tickets |
| `GET` | `/api/bookings/me` | Signed-in | List the current user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Booking owner | Cancel before event start |
| `GET` | `/api/admin/bookings` | Admin | View bookings with user and event details |

Search query parameters: `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, and `maxPrice`. Text search treats input literally and ignores case. Events already started are not included in search or the upcoming list.

### Sample requests

Register:

```http
POST /api/auth/register
Content-Type: application/json

{"name":"Ada Lovelace","email":"ada@example.com","password":"use-a-long-private-password"}
```

Book two tickets:

```http
POST /api/events/65f000000000000000000001/book
Authorization: Bearer <token>
Content-Type: application/json

{"tickets":2}
```

Search by category, price, and date:

```http
GET /api/events/search?category=Music&minPrice=20&maxPrice=80&startDate=2030-01-01T00:00:00.000Z
```

## Testing

The backend follows RED/GREEN/REFACTOR: endpoint and model tests are written before their implementations, then rerun after each feature. Integration tests use an in-memory MongoDB replica set for transaction and concurrency behavior.

Run all tests:

```powershell
npm.cmd test
```

Backend coverage:

```powershell
npm.cmd run test:coverage --workspace backend
```

Frontend production build:

```powershell
npm.cmd run build --workspace frontend
```

**Verified during this development:** 42 backend tests passed across seven Jest suites, with 85.16% statement coverage in the most recent coverage run. Four frontend tests passed across three Vitest files. The Vite production build completed successfully. These are local results; they do not verify a live deployment.

## Screenshots

Screenshots have not been captured in this workspace. The landing page, event search, event detail, bookings, and admin pages are implemented; add real screenshots here after running the app against a configured database.

## Admin and user workflows

- A user registers or logs in, browses and filters events, books tickets, and cancels an eligible booking from **My tickets**.
- An administrator is provisioned with the private script, signs in at **Admin login**, then uses the admin dashboard to create, update, delete, and add seats to events, and view bookings.
- The UI hides admin navigation from regular users. Every admin API route independently checks the signed-in user's role.

## Deployment

Deployment configuration is prepared in `render.yaml` and `frontend/vercel.json`; no deployment has been performed or verified.

1. Create a MongoDB Atlas cluster and set its connection string as Render's `MONGODB_URI`.
2. Create a Render web service from the repository blueprint. Set `CLIENT_ORIGIN` to the deployed Vercel origin. Render generates `JWT_SECRET`; keep it private.
3. Create a Vercel project with the `frontend` directory as the root. Use `npm install` for installation, `npm run build` for the build command, and `dist` as the output directory. Set `VITE_API_URL` to the Render API's `/api` URL.
4. After deployment, provision the admin through a secure environment and verify the health endpoint, CORS origin, registration, booking, cancellation, and frontend routes.

Live API and frontend URLs are intentionally omitted until deployment has actually been completed and checked.

## Git workflow

Use small commits that describe the real change, such as `test: add booking concurrency coverage` and `feat: add transaction-safe ticket booking`. For AI-assisted commits, include the requested co-author trailer after a blank paragraph. Do not create historical commits that did not happen.

## My AI Usage

OpenAI Codex assisted with the system architecture, React and Express implementation, test cases, debugging, and this documentation. It implemented code and tests incrementally and used test failures to guide the changes. The generated code and suggestions were reviewed during implementation and adjusted when tests exposed behavior or setup issues (including the portable `bcryptjs` dependency and MongoDB transaction requirements).

This section describes actual AI assistance in this workspace. A first-person account of what the project owner personally learned cannot be stated accurately on their behalf. The walkthrough and tests provide material for the owner to add their own reflection after reviewing the implementation.

## Future enhancements

- Add payment processing and refund workflows.
- Add email confirmations and reminders.
- Add pagination and richer event recommendations.
- Add audit logs and automated backups for production operations.
- Add browser-level end-to-end testing and accessibility review.
