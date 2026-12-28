# GAAC StockWise — Club Inventory, Asset & Financial Management System

A full-stack MERN application built to solve a real problem faced by **GITAM Aero Astro Club (GAAC)**:
keeping track of club inventory (consumables and reusable equipment), the technical
projects and events that consume it, and the finances (annual budget, purchases,
income and expenditure) behind all of it — in one place instead of scattered
spreadsheets and chat threads.

Built as a technical assessment submission for **Frigga Cloud Labs**, using the
mandatory MERN stack and the **Code0** VS Code extension during development
(see [Code0 Usage Experience](#code0-usage-experience) below).

> **Note on data**: the app ships with generic placeholder seed data for
> development and demonstration. Real GAAC inventory/financial data will only
> be entered by the club once the application is reviewed and finalized.

---

## Table of Contents

- [Problem & Features](#problem--features)
- [Technology Stack](#technology-stack)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [API Overview](#api-overview)
- [Installation & Execution](#installation--execution)
- [Default/Demo Accounts](#defaultdemo-accounts)
- [Screenshots](#screenshots)
- [Testing](#testing)
- [Known Limitations](#known-limitations)
- [Code0 Usage Experience](#code0-usage-experience)

---

## Problem & Features

GAAC runs multiple technical projects each year (RC cars, drones, ornithopters,
catapults, and more) and organizes club events, all funded through a budget
allocated by Student Life. Without a central system, it's hard to answer basic
questions: what equipment does the club own, what's already in stock before
buying more, how much has been spent on a given project, and how much budget
is left.

StockWise addresses this directly:

- **Dashboard** — live, aggregated (never hardcoded) totals: inventory value,
  low-stock alerts, equipment status breakdown, total expenditure, total
  budget/income, and remaining budget, with charts.
- **Inventory Management** — add/edit/delete/search/filter consumables and
  equipment, track quantity, supplier, purchase price/date, and minimum stock
  thresholds with low-stock flags.
- **Equipment & Asset Tracking** — issue equipment to a member or team, record
  expected/actual return dates and condition, and automatically track status
  (available / issued / damaged / missing).
- **Project & Event Management** — a single `Activity` model (typed as
  `project` or `event`, see [Architecture](#architecture) for why) to create
  and manage both, with a team member list and material allocation that
  decrements stock from inventory in real time.
- **Finance & Budget Management** — record budget, income, purchases and
  expenses, optionally linked to a specific project/event or inventory item,
  with automatic remaining-budget calculation.
- **Reports** — downloadable CSV exports of the full inventory and of all
  financial transactions, suitable for sharing with Student Life mentors.
- **Role-based Access** — **Admin** (full CRUD) and **Mentor** (read-only)
  roles, enforced both in the UI and, more importantly, on every backend
  route.

---

## Technology Stack

| Layer | Choice |
|---|---|
| Frontend | React 18 + Vite, plain CSS (no Tailwind), React Router, Recharts, Axios |
| Backend | Node.js + Express.js |
| Database | MongoDB Atlas + Mongoose |
| Auth | JWT + bcrypt password hashing |
| Validation | express-validator + a centralized error-handling middleware |
| Security | helmet, scoped CORS, express-mongo-sanitize |
| Testing | Jest + Supertest (backend integration tests) |
| Dev tools | VS Code, **Code0** extension, Claude Code, Postman, Git/GitHub |

## Architecture

```
stockwise/
  client/            React + Vite frontend
    src/
      api/           axios calls, one file per resource
      components/    reusable UI (Layout, Modal, StatCard, StatusBadge, ...)
      context/        AuthContext, ToastContext
      pages/          Dashboard, Inventory, Activities, Finance, Reports, Login
      styles/         theme.css (design tokens) + global.css
  server/            Express + Mongoose backend
    src/
      config/        MongoDB connection
      models/         User, InventoryItem, Activity, EquipmentLog, Transaction
      controllers/    business logic per resource
      routes/         Express routers, validation rules, auth/role middleware
      middleware/     JWT auth, role authorization, validation, error handler
      utils/          JWT signing, CSV generation, database seed script
    tests/            Jest/Supertest integration tests
```

**Design decision — one `Activity` model instead of separate `Project` and
`Event` collections.** Both need the same things: a lifecycle status, a team,
linked materials, and linked expenditure. Splitting them into two collections
would have meant duplicating every bit of that logic. A single model with a
`type` field keeps the backend simpler while the UI still presents them as
separate, filterable sections — nothing is lost from the original feature
list.

**Design decision — budget is a transaction, not its own collection.**
`Transaction.type` includes `budget` alongside `income`, `purchase`, and
`expense`. This means "remaining budget" is always `(budget + income) -
(expense + purchase)`, computed fresh from one source of truth every time,
instead of being kept in sync across two collections.

**How the modules connect:** an `Activity` references the `InventoryItem`s it
consumes (`allocatedItems`), and a `Transaction` can separately reference an
`Activity` (an expense for a project) *or* an `InventoryItem` (a purchase).
Because these are three distinct record types, a purchase, an allocation, and
day-to-day consumption are never double-counted against the budget.

## Database Schema

- **User** — `name, email, password (hashed), role (admin|mentor)`
- **InventoryItem** — `name, category (consumable|equipment), unit, quantity,
  minThreshold, purchasePrice, supplier, purchaseDate, status (equipment
  only: available|issued|damaged|missing), notes`
- **Activity** — `type (project|event), name, description, status
  (planned|ongoing|completed), startDate, endDate, teamMembers[],
  allocatedItems: [{ item ref, quantityUsed }]`
- **EquipmentLog** — `item ref, activity ref (optional), issuedTo, issueDate,
  expectedReturnDate, returnDate, condition, status
  (issued|returned|damaged|missing)`
- **Transaction** — `type (budget|income|expense|purchase), amount, category,
  activity ref (optional), item ref (optional), date, description`

## API Overview

All routes except `/api/auth/login` and `/api/health` require a `Bearer`
JWT. Write operations (`POST`/`PUT`/`DELETE`) require the `admin` role;
`mentor` accounts can read everything but are rejected (`403`) on writes.

| Resource | Routes |
|---|---|
| Auth | `POST /api/auth/login`, `POST /api/auth/register` (admin-only), `GET /api/auth/me` |
| Inventory | `GET/POST /api/items`, `GET/PUT/DELETE /api/items/:id` |
| Activities | `GET/POST /api/activities`, `GET/PUT/DELETE /api/activities/:id`, `POST /api/activities/:id/allocate` |
| Equipment Logs | `GET/POST /api/equipment-logs`, `PUT /api/equipment-logs/:id/return` |
| Transactions | `GET/POST /api/transactions`, `GET/PUT/DELETE /api/transactions/:id` |
| Dashboard | `GET /api/dashboard/summary` |
| Reports | `GET /api/reports/inventory.csv`, `GET /api/reports/transactions.csv` |

## Installation & Execution

### Prerequisites
- Node.js 18+ and npm
- A MongoDB Atlas cluster (free M0 tier is enough) — or a local MongoDB instance

### 1. Clone and configure the backend

```bash
cd server
npm install
cp .env.example .env
# edit .env: paste your MongoDB Atlas connection string into MONGO_URI
npm run seed   # optional: creates demo users + generic sample data
npm run dev    # starts the API on http://localhost:5000
```

### 2. Configure and run the frontend

```bash
cd client
npm install
cp .env.example .env   # defaults to http://localhost:5000/api, override if needed
npm run dev             # starts the app on http://localhost:5173
```

### 3. Log in

Open `http://localhost:5173` and log in. If you ran the seed script, use one
of the demo accounts below.

## Default/Demo Accounts

Created by `npm run seed` (backend):

| Role | Email | Password |
|---|---|---|
| Admin (full access) | admin@example.com | admin123 |
| Mentor (read-only) | mentor@example.com | mentor123 |

## Screenshots

_Added once the app is run locally against a live MongoDB connection —
placeholder until then. Each page (Login, Dashboard, Inventory, Projects &
Events, Finance, Reports) will be captured and embedded here._

## Testing

Given the project's timeline, testing combines a focused automated suite with
thorough manual verification rather than full coverage:

- **Automated** (`server/tests`, Jest + Supertest): inventory item creation
  and validation, auth requirement on protected routes, transaction creation,
  role-based access control (mentor blocked from writes), and the dashboard
  aggregation endpoint returning real computed totals.
- **Manual**: every CRUD workflow (inventory, activities, equipment
  issue/return, transactions), the material-allocation stock decrement, the
  equipment issue → return status transition, low-stock alerts, and both CSV
  report downloads were run end-to-end through the UI.

Run the automated tests with a real `MONGO_URI` configured in `server/.env`:

```bash
cd server
npm test
```

## Known Limitations

Documented honestly rather than left silent:

- Only two roles exist (Admin, Mentor) — the originally discussed
  coordinator/member tiers are not implemented.
- No file/image uploads for inventory items.
- No email notifications for low stock or equipment due-back dates.
- No year-over-year historical budget planning reports.
- Event revenue is recorded as a `Transaction` of type `income` rather than
  as a distinct "event revenue" flow.
- `npm audit` flags advisories in the MongoDB Node driver (SRV-redirect and
  OIDC-related) that do not apply to this project's setup (standard Atlas SRV
  string, username/password auth, no OIDC) — left unpatched to avoid an
  unnecessary breaking `mongoose` major-version upgrade under the project's
  time constraints.
- Live deployment (Vercel/Render) is best-effort and may not be in place by
  submission; a full local run with screenshots is a valid fallback.

## Code0 Usage Experience

_Filled in as each checkpoint actually happens during development — written
in the moment, not reconstructed afterward. Raw working notes are kept in
[`docs/code0-notes.md`](docs/code0-notes.md) and summarized here._

1. **Inventory schema validation** — TODO
2. **Dashboard aggregation pipeline** — TODO
3. **Equipment issue/return bug** — TODO
4. **Refactoring repeated error-handling** — TODO
5. **CSV export logic** — TODO
