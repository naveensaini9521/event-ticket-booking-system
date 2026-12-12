# Event Ticket Booking System

A full-stack event ticket booking platform built with **FastAPI + PostgreSQL** on the backend and **React + Vite + Tailwind** on the frontend. Supports user registration, JWT authentication, admin event management, event search, ticket booking with concurrency safety, and booking cancellation.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | Python 3.12, FastAPI, SQLAlchemy 2.x, Pydantic v2 |
| Database | PostgreSQL 16 (via Docker) |
| Migrations | Alembic |
| Auth | JWT (python-jose) + bcrypt (passlib) |
| Frontend | React 18, Vite, Tailwind CSS, React Router, Axios |
| Testing | Pytest + FastAPI TestClient |
| Containers | Docker Compose (Postgres) |

---

## Features

### Backend
- User registration and login with bcrypt password hashing
- JWT-based authentication, role-based authorization (`user` / `admin`)
- Admin-only event CRUD (create, update, delete)
- Public event listing (upcoming only) and search (name, venue, category, price range, date range)
- Transactional ticket booking with **row-level locking** (`SELECT ... FOR UPDATE`) to prevent overselling
- Booking price snapshot (ticket price at booking time is preserved forever)
- Cancellation with ownership check, double-cancel prevention, past-event prevention, and seat restoration
- Database-level constraints: unique event codes, `ON DELETE RESTRICT` for booking history

### Frontend
- Responsive homepage with upcoming events grid
- Registration and login forms with validation and error banners
- Booking modal with live total price calculation and max-seat guard
- "My Bookings" page with cancel button and status badges
- Admin panel: create event, delete event, add seats
- Protected routes (auth + admin-only)

---

## Project Structure

```
event-ticket-booking-system/
├── backend/
│   ├── alembic/              # Database migrations
│   ├── app/
│   │   ├── api/routes/       # FastAPI routers
│   │   ├── core/             # Config, security, dependencies
│   │   ├── db/               # SQLAlchemy engine, Base
│   │   ├── models/           # ORM models (User, Event, Booking)
│   │   ├── schemas/          # Pydantic request/response
│   │   └── services/         # Business logic
│   ├── tests/                # Pytest suite
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/              # Axios client + service modules
│   │   ├── components/       # Navbar, BookModal, ProtectedRoute
│   │   ├── context/          # AuthContext
│   │   └── pages/            # Home, Login, Register, Bookings, Admin
│   └── package.json
├── db-init/                  # Postgres init script (creates test DB)
├── prompts/                  # Raw AI chat history (see below)
├── screenshots/              # App screenshots
├── docker-compose.yml
├── test-report.xml           # Pytest JUnit XML output
└── README.md
```

---

## Local Setup

### Prerequisites
- Python 3.12+
- Node.js 20+
- Docker + Docker Compose

### 1. Clone and configure

## Local Setup & Installation

### Prerequisites
- Docker and Docker Compose installed on your machine.

### Quick Start (Docker)

1. **Clone the repository:**
   ```bash
   git clone <your-repo-url>
   cd event-ticket-booking-system

Create `backend/.env` (copy from `backend/.env.example` and fill in):

Set up environment variables:
Copy the example environment files:

bash
# Root environment for Docker
cp .env.example .env

# Backend environment for FastAPI
cp backend/.env.example backend/.env


### Environment Variables Setup

Before running the project, you must set up the environment variables.

1. **Root `.env` (Docker):**
   ```bash
   cp .env.example .env
Backend .env (FastAPI):

bash
cp backend/.env.example backend/.env
Frontend .env (React/Vite):

bash
cp frontend/.env.example frontend/.env
text

```env
DB_PASSWORD=your_db_password
DATABASE_URL=postgresql+psycopg2://event_user:your_db_password@localhost:5433/event_booking
TEST_DATABASE_URL=postgresql+psycopg2://event_user:your_db_password@localhost:5433/event_booking_test
JWT_SECRET_KEY=your_long_random_secret
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123
```

Create root `.env` (for Docker Compose):

```env
DB_PASSWORD=your_db_password
```

Create `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000
```

### 2. Start the database

```bash
docker compose up -d
```

Wait for `docker compose ps` to show **healthy**.

### 3. Backend setup

```bash
cd backend
python -m venv ../venv
source ../venv/bin/activate          # Windows: ..\venv\Scripts\activate
pip install -r requirements.txt
alembic upgrade head
uvicorn app.main:app --reload --port 8000
```

API docs available at `http://localhost:8000/docs`.

### 4. Frontend setup

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### 5. Create an admin user

1. Register a user via `http://localhost:5173/register` (use `admin@example.com`)
2. Promote to admin:
   ```bash
   docker exec -it event-booking-db psql -U event_user -d event_booking \
     -c "UPDATE users SET role='admin' WHERE email='admin@example.com';"
   ```
3. Log out and log back in — the **Admin Panel** link appears in the navbar.

---

## Running the Tests

```bash
cd backend
source ../venv/bin/activate
pytest -v
```

Generate the JUnit XML report:

```bash
pytest --junitxml=../test-report.xml
```

### Test Coverage Summary

| Area | Tests | What's covered |
|---|---|---|
| Auth | 7 | Register, login, duplicate email, JWT-protected routes |
| Events | 15 | Admin create/delete/update, unique code, category validation, list upcoming, search filters, add seats |
| Bookings | 13 | Booking rules, seat decrement, price snapshot, overbooking prevention, cancel rules, ownership, **concurrency** |

Total: **35 tests, all passing.**

---

## Screenshots

> Add screenshots to `screenshots/` and reference them here.

- Homepage with event grid
- Login page
- Registration page
- Booking modal
- My Bookings page
- Admin panel
- Swagger docs (`/docs`)

---

## My AI Usage

### Tools used
- **ChatGPT** (GPT-4o via the web interface)

### How I used them
- **Architecture planning**: I asked ChatGPT to help me break down the business rules into a phase-by-phase implementation plan and to review the domain model (User, Event, Booking) for DB-level constraints.
- **TDD scaffolding**: I asked ChatGPT to generate the *shape* of failing tests (RED phase) for each business rule; I reviewed each test to confirm it asserted the right error code and side-effect (e.g. seats must not change on a rejected booking).
- **Boilerplate**: I used ChatGPT for repetitive Pydantic schemas and SQLAlchemy model declarations.
- **Debugging**: When I hit issues (bcrypt / passlib incompatibility, CORS preflight 405, circular import between `Base` and models), I described the error and asked for possible causes; I then verified the fix locally with the test suite before committing.
- **Frontend scaffolding**: Vite + Tailwind setup, the Axios client with token interceptor, and the `AuthContext` were generated with ChatGPT assistance and then adapted to my UI.
- **README drafting**: I used ChatGPT to draft sections of this README, then edited for accuracy.

### Reflection on impact
- **Speed**: ChatGPT removed the blank-page problem for boilerplate — I could focus on the *business logic* and the **TDD workflow** rather than on remembering exactly how `passlib.CryptContext` is configured.
- **Correctness**: For anything non-trivial (transactional booking with row locking, unique-code checks, cancellation rules), I explicitly wrote the tests first and treated any generated code as a suggestion to be verified. I did not trust "it looks right" — I trusted the test suite.
- **Debugging**: ChatGPT was most valuable when I hit environment/tooling errors. It was faster at pattern-matching "`bcrypt.__about__` missing" → "pin bcrypt to 4.0.1" than I would have been.
- **What I did NOT outsource**: All business rules, transaction design, error semantics, and test coverage decisions are mine. I reviewed every line of service-layer code and can walk through it line by line in an interview.

### Transparency
Every commit that used AI assistance includes a `Co-authored-by: ChatGPT` trailer in the commit message. The full conversation history is preserved unedited in the `prompts/` folder at the repository root.

---

## Design Decisions & Trade-offs

| Decision | Rationale |
|---|---|
| Sync SQLAlchemy (not async) | Simpler transaction boundaries; `SELECT ... FOR UPDATE` is straightforward to reason about |
| `NUMERIC(10,2)` for money | Avoids floating-point rounding errors |
| Booking stores `ticket_price` + `total_price` snapshots | Price changes on the event do not retroactively alter historical receipts |
| `ON DELETE RESTRICT` on `bookings.event_id` | Event history is protected at the DB layer, not just the service layer |
| Unique index on `event_code` and `email` | Race-safe — duplicates rejected even if the app check is bypassed |
| Row-level lock in booking and cancel | Prevents overselling under concurrency; verified by `test_concurrent_bookings_prevent_overselling` |
| JWT (stateless) | Logout is client-side only — the short 30-minute expiry limits the blast radius of a leaked token |

---

## API Reference

### Auth
- `POST /api/auth/register` — public
- `POST /api/auth/login` — public, returns JWT
- `GET /api/auth/me` — protected

### Events
- `POST /api/events` — admin only
- `GET /api/events` — public (upcoming only)
- `GET /api/events/search` — public (`name`, `venue`, `category`, `min_price`, `max_price`, `from_date`, `to_date`)
- `PUT /api/events/:id` — admin only
- `DELETE /api/events/:id` — admin only
- `POST /api/events/:id/add-seats` — admin only

### Bookings
- `POST /api/events/:id/book` — protected
- `GET /api/bookings/me` — protected
- `POST /api/bookings/:id/cancel` — protected (owner only)

---
