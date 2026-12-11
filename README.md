# UniReserve – Smart Campus Resource Booking & Management System

A full-stack MERN application for booking campus resources (labs, rooms, halls,
fields). Students and teachers can browse resources, check availability, and
request bookings; an admin approves or rejects requests, manages resources, and
views simple usage reports.

This project was built for a university React internship. It deliberately uses a
small, beginner-friendly stack and the exact coding style taught in the
`learn-react-batch1` (branch `class-11`) training repository.

---

## Table of contents

1. [Honesty notes (please read first)](#honesty-notes-please-read-first)
2. [Tech stack](#tech-stack)
3. [Features](#features)
4. [The seven resource categories](#the-seven-resource-categories)
5. [Project structure](#project-structure)
6. [Prerequisites (Windows + VS Code)](#prerequisites-windows--vs-code)
7. [Backend setup & run](#backend-setup--run)
8. [Frontend setup & run](#frontend-setup--run)
9. [How the two halves connect](#how-the-two-halves-connect)
10. [Booking rules](#booking-rules)
11. [Conflict protection & its honest limitation](#conflict-protection--its-honest-limitation)
12. [What has been verified vs. what you must test locally](#what-has-been-verified-vs-what-you-must-test-locally)
13. [Default accounts](#default-accounts)
14. [More documentation](#more-documentation)

---

## Honesty notes (please read first)

A few things are stated plainly so nothing in this project is misrepresented:

- **Backend library choices.** The two Notion backend guides (an Express CRUD
  API guide and a JWT Auth guide) could **not be accessed** while building this
  project. With the your permission, **Mongoose**, **bcryptjs**, and
  **jsonwebtoken** were therefore selected as **standard beginner defaults** for
  the database layer, password hashing, and token auth respectively. If the
  Notion guides taught a different approach, this is the reason for any
  difference.
- **Training slides.** The four "Industrial Training" slide decks (HTML, CSS,
  Tailwind, JavaScript) were referenced but were **not present as readable files**
  in the workspace, so their exact contents could not be quoted. The verified
  `class-11` GitHub repository was used as the authoritative source for the
  frontend coding style instead, which is sufficient.
- **Automated testing in the build sandbox.** The sandbox used to build this
  project could not run a real MongoDB instance, so full end-to-end HTTP tests
  were **not** executed there. What *was* verified automatically is described in
  [section 12](#what-has-been-verified-vs-what-you-must-test-locally), and a full
  manual testing checklist is in [`docs/TESTING.md`](docs/TESTING.md).

---

## Tech stack

**Backend**

- Node.js + Express.js (REST API)
- MongoDB Community + Mongoose (data + schemas)
- bcryptjs (password hashing)
- jsonwebtoken (JWT auth)
- cors, dotenv

No other backend libraries are used.

**Frontend** (matches the verified `class-11` training style)

- React 19 + Vite
- Tailwind CSS **v4** via the `@tailwindcss/vite` plugin (no `tailwind.config.js`,
  no PostCSS file — configuration lives in `src/index.css`)
- react-router **v8** (`createBrowserRouter` from `react-router`,
  `RouterProvider` from `react-router/dom`, nested routes with `<Outlet/>`)
- daisyUI 5 (component classes)
- lucide-react (icons)
- react-loader-spinner (`RotatingLines` loading state)
- Data fetching with the `fetch` API using `.then().then()`
- Functional, arrow-function components with `export default` at the bottom
- **Times New Roman** across the entire UI

---

## Features

**Student / Teacher**

- Register (as *student* or *teacher* only), log in, and log out
- View all resources; **search by name** and **filter by category**
- View resource details
- Pick a date + time and **check availability**
- Submit a booking request
- View **only their own** bookings and each booking's status/details
- Cancel their own **Pending** or **Approved** booking before it starts
- View in-app notifications (booking submitted / approved / rejected)

**Admin**

- Log in using a **securely, controlled-created** admin account (public
  registration can never create an admin)
- Dashboard totals (users, resources, bookings, pending approvals)
- Add and update resources; mark a resource **Unavailable** or under
  **Maintenance** (via the resource status)
- View all bookings; **approve** or **reject** (a rejection reason is required)
- View booking history, the users list, and a **basic usage report**

---

## The seven resource categories

These are fixed and used everywhere (never renamed, merged, added, or removed):

1. Computer Lab
2. Seminar Room
3. Auditorium
4. Conference Room
5. Sports Field
6. Meeting Room
7. Indoor Games Room

---

## Project structure

```
unireserve/
├─ backend/                 Express + MongoDB API
│  ├─ src/
│  │  ├─ config/db.js        Mongoose connection
│  │  ├─ models/             User, Resource, Booking, Notification
│  │  ├─ controllers/        auth, resource, booking, notification, admin
│  │  ├─ middleware/         auth (protect/adminOnly), errorHandler
│  │  ├─ routes/             one router per resource area
│  │  ├─ utils/              constants, time helpers, token, notify
│  │  ├─ scripts/            createAdmin.js, seed.js
│  │  ├─ app.js              express app (cors, json, routes, errors)
│  │  └─ server.js           connect DB then listen
│  ├─ verify.mjs             database-independent verification suite
│  ├─ .env.example
│  └─ package.json
├─ frontend/                React 19 + Vite client
│  ├─ src/
│  │  ├─ components/         Header, Footer, layouts, ui, routing guards
│  │  ├─ context/           AuthContext (session store)
│  │  ├─ pages/             16 pages (incl. pages/admin/*)
│  │  ├─ utils/             api.js, constants.js
│  │  ├─ router.jsx          all routes + guards
│  │  ├─ main.jsx            entry (RouterProvider + AuthProvider)
│  │  └─ index.css           Tailwind v4 + daisyUI + Times New Roman
│  ├─ .env.example
│  └─ package.json
└─ docs/                    API.md, TESTING.md, PRESENTATION.md, BANGLA_EXPLANATION.md
```

---

## Prerequisites (Windows + VS Code)

1. **Node.js** (v18 or newer; v20/22 recommended) — <https://nodejs.org>.
   Check with `node -v` and `npm -v` in a terminal.
2. **MongoDB Community Server** — <https://www.mongodb.com/try/download/community>.
   Install it and make sure the **MongoDB service is running**. The default
   local connection string `mongodb://127.0.0.1:27017/unireserve` is used.
   (MongoDB Compass is optional but handy for viewing data.)
3. **VS Code** — open the `unireserve` folder. Two terminals are useful: one for
   the backend and one for the frontend. In VS Code use *Terminal → Split
   Terminal*.

---

## Backend setup & run

```bash
cd backend
npm install                 # install dependencies

# create your env file from the template, then open it and set a real JWT secret
copy .env.example .env       # (Windows)  —  on macOS/Linux use: cp .env.example .env

npm run create-admin        # creates the first admin from ADMIN_* values in .env
npm run seed                # (optional) load 7 demo resources + 2 demo users

npm run dev                 # start with auto-reload (nodemon) on http://localhost:5000
# or:
npm start                   # start once without auto-reload
```

Check it is alive by visiting <http://localhost:5000/api/health> — you should see
a small JSON response.

> The first admin is created **only** through `npm run create-admin`, which reads
> `ADMIN_NAME` / `ADMIN_EMAIL` / `ADMIN_PASSWORD` from `.env`. There is no way to
> register an admin through the public form.

---

## Frontend setup & run

```bash
cd frontend
npm install                 # install dependencies

copy .env.example .env       # (Windows)  —  macOS/Linux: cp .env.example .env
# .env sets VITE_API_URL=http://localhost:5000/api  (change only if your
# backend runs elsewhere)

npm run dev                 # start Vite dev server on http://localhost:5173
```

Open <http://localhost:5173> in your browser. Register a student/teacher account,
or log in with the admin account you created.

To make a production build: `npm run build` (output goes to `frontend/dist`).

---

## How the two halves connect

- The **backend** runs on **port 5000** and serves everything under `/api`
  (for example `POST /api/auth/login`, `GET /api/resources`).
- The **frontend** runs on **port 5173** (Vite's default) and reads the backend
  address from `VITE_API_URL` in `frontend/.env`. All requests go through one
  small helper (`src/utils/api.js`) that adds the base URL and, when logged in,
  the `Authorization: Bearer <token>` header.
- **CORS**: the backend allows the frontend origin using the `CLIENT_URL` value
  in `backend/.env` (default `http://localhost:5173`).
- **Auth**: on login/register the backend returns a JWT. The frontend stores it
  in `localStorage` and sends it on protected requests. On refresh the app calls
  `GET /api/auth/me` to restore the session.

If you change the backend port, update **both** `backend/.env` (`PORT`) and
`frontend/.env` (`VITE_API_URL`).

---

## Booking rules

- **Campus time** is **Asia/Dhaka (UTC+6)**. All date/time checks use campus time.
- **Same-day bookings only** in this first version: the booking date must equal
  today's campus date, and the start time cannot be in the past.
- Times are stored as simple strings: date `YYYY-MM-DD`, start/end `HH:MM`
  (24-hour). End time must be after start time.
- **Participants** must be a positive whole number and cannot exceed the
  resource's capacity.
- **Statuses**: `Pending`, `Approved`, `Rejected`, `Cancelled`, `Completed`.
  `Completed` is **not stored** — it is **derived at read time**: an `Approved`
  booking whose end time has passed is shown as `Completed`.

---

## Conflict protection & its honest limitation

- A booking request is blocked if it overlaps an **already Approved** booking for
  the same resource on the same date. Pending requests do **not** block each
  other, so two people may have overlapping *pending* requests — the admin
  decides between them.
- The overlap rule is exactly:

  ```
  newStart < existingEnd  AND  newEnd > existingStart
  ```

  This means back-to-back bookings are allowed (e.g. `09:00–10:00` and
  `10:00–11:00` do **not** clash).
- The same conflict check runs **again immediately before an admin approves** a
  booking, so a slot that filled up after the request was made will be caught.

**Honest limitation.** This is a beginner-level implementation and is **not
perfectly concurrency-safe**. It does **not** use MongoDB transactions or
database-level locks. In a rare race — two approvals for overlapping slots
happening at almost the same instant — both re-checks could pass before either
write lands. For a class project this is acceptable; a production system would
add transactions or a unique constraint to fully prevent it.

---

## What has been verified vs. what you must test locally

**Automatically verified during the build** (run it yourself with
`cd backend && node verify.mjs`) — **48/48 checks pass**:

- All time helpers (`timeToMinutes`, `isValidDateString`, `nowInCampusTime`)
- The overlap rule against every worked example (adjacent = free, partial /
  inside / enveloping = clash)
- JWT sign/verify round-trip (the token carries only the user id)
- Constants match the brief exactly (the 7 categories verbatim and in order,
  the booking/resource statuses, public roles limited to student/teacher)
- Every backend module imports cleanly (all routes/controllers/app wire up)

The frontend also **builds successfully** (`cd frontend && npm run build`).

**You must test locally with real MongoDB running** (the sandbox could not):

- The full HTTP request/response flow for every endpoint
- Registration/login, protected + admin-only access enforcement
- Booking creation, approval, rejection, cancellation, and the approval-time
  re-check returning `409` on a real conflict

Follow the step-by-step list in [`docs/TESTING.md`](docs/TESTING.md).

---

## Default accounts

After running the setup scripts:

- **Admin** — from your `backend/.env` (`ADMIN_EMAIL` / `ADMIN_PASSWORD`).
  The template defaults are `admin@unireserve.edu` / `Admin@12345` — change these.
- **Demo student** (from `npm run seed`) — `student@unireserve.edu` / `Test@12345`
- **Demo teacher** (from `npm run seed`) — `teacher@unireserve.edu` / `Test@12345`

> These are development defaults. Change all passwords before using anywhere real.

---

## More documentation

- [`docs/API.md`](docs/API.md) — every endpoint with request/response examples
- [`docs/TESTING.md`](docs/TESTING.md) — manual testing checklist (with real MongoDB)
- [`docs/PRESENTATION.md`](docs/PRESENTATION.md) — a script for presenting to your teacher
- [`docs/BANGLA_EXPLANATION.md`](docs/BANGLA_EXPLANATION.md) — simple Bangla explanation of the major files and the request→response flow
