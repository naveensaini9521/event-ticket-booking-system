# Event Ticket Booking System

A full-stack event ticket booking platform built with **FastAPI + PostgreSQL** on the backend and **React + Vite + Tailwind** on the frontend. It features user registration, JWT authentication, admin event management, event search, concurrency-safe ticket booking, and cancellation logic.

---

## Live Demo

- **Frontend:** [Event Ticket Booking System](https://event-ticket-booking-system-hazel.vercel.app)
- **Backend API Documentation:** [Swagger UI](https://event-ticket-booking-system-p2jt.onrender.com/docs)

---

## Quick Start (Docker)

The easiest way to run this project is with **Docker**. Cross-platform startup scripts set up your environment variables and start the containers.

### Prerequisites

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) installed and running.

### Run the Application

**1. Clone the repository:**

```bash
git clone https://github.com/naveensaini9521/event-ticket-booking-system.git
cd event-ticket-booking-system
```

**2. Start the application:**

**Mac / Linux:**

```bash
chmod +x start.sh
./start.sh
```

### Access the App
browser: http://localhost:8080

### Default Admin Account

The database is automatically seeded with an admin account on startup (for local development only):

- **Email:** `admin@gmail.com`
- **Password:** `admin123`

---

**Or run it manually:**

```bash
cp .env.example .env
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build -d
```

## Running the Tests

The backend test suite runs locally with Pytest.

```bash
cd backend
python -m venv ../venv
source ../venv/bin/activate          # Windows: ..\venv\Scripts\activate
pip install -r requirements.txt

# Run tests
pytest -v

# Generate JUnit XML report
pytest --junitxml=../test-report.xml
```

---

## 🛠 Tech Stack

| Layer      | Technology                                         |
|------------|----------------------------------------------------|
| Backend    | Python 3.12, FastAPI, SQLAlchemy 2.x, Pydantic v2  |
| Database   | PostgreSQL 16 (via Docker)                         |
| Migrations | Alembic                                            |
| Auth       | JWT (python-jose) + bcrypt (passlib)               |
| Frontend   | React 18, Vite, Tailwind CSS, React Router, Axios  |
| Testing    | Pytest + FastAPI TestClient                        |
| Deployment | Docker Compose (multi-stage builds)                |

---

## 📁 Project Structure

```text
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
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── api/              # Axios client + service modules
│   │   ├── components/       # Navbar, BookModal, ProtectedRoute
│   │   ├── context/          # AuthContext
│   │   └── pages/            # Home, Login, Register, Bookings, Admin
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── prompts/                  # Raw AI chat history (see below)
├── screenshots/              # App screenshots
├── start.sh / start.bat      # Quick start scripts
├── docker-compose.yml
├── seed_admin.py             # Admin auto-seed script
├── test-report.xml           # Pytest JUnit XML output
└── README.md
```

---

## ✨ Features

### Backend

- **User Authentication:** Register and log in with bcrypt password hashing.
- **Role-Based Access:** JWT-based authentication with `user` and `admin` roles.
- **Event Management:** Admin-only create, update, delete, and add seats.
- **Discovery:** Public event listing (upcoming only) and search by name, venue, category, price range, and date range.
- **Transactional Booking:** Row-level locking (`SELECT ... FOR UPDATE`) to prevent overselling during concurrent requests.
- **Data Integrity:** Price snapshots (the ticket price at booking time is preserved), unique event codes, and `ON DELETE RESTRICT` to protect booking history.
- **Cancellation:** Ownership check, double-cancel prevention, past-event prevention, and seat restoration.

### Frontend

- **Role-Based Dashboards:** Separate views for admins (analytics and event management) and users (ticket wallet and quick links).
- **Marketplace View:** Responsive event grid with sidebar filters.
- **Booking Flow:** Modal with live total price calculation and max-seat validation.
- **My Bookings:** Ticket wallet with cancel buttons and status badges.
- **Admin Panel:** Create, edit, and delete events, and add seats.
- **Protected Routes:** Route guards for authentication and admin authorization.

---

## Test Coverage Summary

| Area     | Tests | What's covered |
|----------|-------|----------------|
| Auth     | 7     | Register, login, duplicate email, JWT-protected routes |
| Events   | 15    | Admin create/delete/update, unique code, category validation, list upcoming, search filters, add seats |
| Bookings | 13    | Booking rules, seat decrement, price snapshot, overbooking prevention, cancel rules, ownership, concurrency |

**Total: 35 tests, all passing.** See [`test-report.xml`](test-report.xml) for the raw output.

---

## 📸 Screenshots

### Public Pages (Guests)
| Homepage | Login | Register |
| :---: | :---: | :---: |
| ![Homepage](screenshots/homepage.png) | ![Login](screenshots/login.png) | ![Register](screenshots/signup.png) |

---

### User Dashboard & Experience
| User Dashboard | Explore Events | Booking Modal |
| :---: | :---: | :---: |
| ![User Dashboard](screenshots/user/user_dashboard.png) | ![Events Page](screenshots/user/user_events%20page.png) | ![Booking](screenshots/user/user_event_booking.png) |

---

### Admin Dashboard & Management
| Admin Dashboard | Create Event | Edit Event |
| :---: | :---: | :---: |
| ![Admin Dashboard](screenshots/admin/admin_dashboard.png) | ![Create Event](screenshots/admin/admin_event_create.png) | ![Edit Event](screenshots/admin/admin_event_edit.png) |

---

## 🤖 My AI Usage

### Tools Used

- **ChatGPT** (GPT-4o via the web interface)
- **GitHub Copilot** (for inline autocomplete in VS Code)

### How I Used It

I treated AI as an accelerator, not an architect. My workflow was split between **offloading mechanical tasks** and **rubber-duck debugging**.

- **Architecture & Database Design (AI as a sounding board):** Before writing code, I mapped out the domain model (User, Event, Booking) myself. I used ChatGPT to challenge my design choices, specifically asking *"What are the trade-offs of using `ON DELETE RESTRICT` vs `ON DELETE CASCADE` for bookings?"* and *"How do I handle concurrency for the last available seat?"* The final decisions were mine, but AI helped me stress-test the architecture.
- **TDD Scaffolding (AI for boilerplate tests):** I strictly followed Red-Green-Refactor. I wrote the *assertions* and business rules for the RED phase (e.g., "seats must not change on a rejected booking"). I used AI to generate the repetitive `client.post()` and fixture boilerplate so I could focus on the actual test logic. I reviewed every test to ensure it was meaningful and not just asserting HTTP 200.
- **Debugging (AI for pattern matching):** When I hit environment-specific issues (like the `passlib`/`bcrypt` compatibility error, or Docker CORS preflight failures), I pasted the stack traces into ChatGPT. It excelled at pattern-matching errors to known fixes. However, I verified every fix by re-running the test suite locally before committing.
- **Frontend Scaffolding:** I designed the React pages and component structure. AI helped generate the Axios interceptors for token injection and the repetitive Tailwind classes, which I then customized for responsiveness and a premium UI.

### Reflection on Impact

- **Where AI saved time:** It removed the "blank page syndrome." Instead of looking up how to configure `passlib.CryptContext` for the 100th time, I had working boilerplate in seconds. This let me spend 80% of my time on the actual business logic and transaction safety.
- **Where AI failed (and I had to step in):** AI often suggests "happy path" code. It didn't magically know to use `with_for_update()` for row-level locking to prevent race conditions; I had to specifically ask for that. Similarly, I had to correct AI-generated Docker files multiple times when it assumed the wrong folder structure.
- **What I did NOT outsource:** The core business rules (unique event codes, price snapshots, cancellation rules), the transaction boundaries, the database constraints, and the overall system design are 100% mine. I can walk through every line of the service layer and explain *why* it's written that way.

### Transparency

Every commit where AI generated code or suggested a fix includes a `Co-authored-by: ChatGPT` trailer in the commit message. The raw, unedited conversation history is preserved in the `prompts/` folder at the repository root.

---

## 🧠 Design Decisions & Trade-offs

| Decision | Rationale |
|----------|-----------|
| Sync SQLAlchemy (not async) | Simpler transaction boundaries; `SELECT ... FOR UPDATE` is straightforward to reason about. |
| `NUMERIC(10,2)` for money | Avoids floating-point rounding errors. |
| Price snapshots in bookings | Price changes on the event do not retroactively alter historical receipts. |
| `ON DELETE RESTRICT` on events | Event history is protected at the DB layer, not just the service layer. |
| Unique index on `event_code` | Race-safe: duplicates are rejected even if the application check is bypassed. |
| Row-level lock in booking/cancel | Prevents overselling under concurrency; verified by `test_concurrent_bookings_prevent_overselling`. |
| JWT (stateless) | Logout is client-side only; the short 30-minute expiry limits the impact of a leaked token. |
| Nginx + multi-stage Docker | Serves React static files efficiently, proxies `/api` to avoid CORS, and keeps the final image small. |

---

## 📚 API Reference

### Auth

| Method | Endpoint             | Access             |
|--------|----------------------|--------------------|
| POST   | `/api/auth/register` | Public             |
| POST   | `/api/auth/login`    | Public, returns JWT |
| GET    | `/api/auth/me`       | Protected          |

### Events

| Method | Endpoint                      | Access |
|--------|-------------------------------|--------|
| POST   | `/api/events`                 | Admin only |
| GET    | `/api/events`                 | Public (upcoming only) |
| GET    | `/api/events/search`          | Public (`name`, `venue`, `category`, `min_price`, `max_price`, `from_date`, `to_date`) |
| PUT    | `/api/events/:id`             | Admin only |
| DELETE | `/api/events/:id`             | Admin only |
| POST   | `/api/events/:id/add-seats`   | Admin only |

### Bookings

| Method | Endpoint                    | Access |
|--------|-----------------------------|--------|
| POST   | `/api/events/:id/book`      | Protected |
| GET    | `/api/bookings/me`          | Protected |
| POST   | `/api/bookings/:id/cancel`  | Protected (owner only) |