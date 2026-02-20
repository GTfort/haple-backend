# HAPLE Backend (MVP)

Backend for the HAPLE MVP — a student business discovery platform. This repository implements seller authentication, business profile CRUD, and lightweight analytics for profile views, WhatsApp clicks, and shares.

---

## Table of contents

1. Overview
2. Features
3. Tech stack
4. Prerequisites
5. Installation
6. Environment variables
7. Database configuration & Prisma
8. Run migrations & seeding
9. Run the app (dev & production)
10. API endpoints (summary + examples)
11. Folder structure
12. Security & validation
13. Logging & analytics
14. How to test the project
15. Next steps / notes

---

## 1. Overview

This backend supports three core user stories:

- Buyers discover and view student businesses without authentication.
- Sellers register, log in, and manage their business profiles.
- The platform records simple analytics events: profile views, WhatsApp clicks, and shares.

---

## 2. Features

- Seller auth (register / login) with JWT tokens
- Business profile create / read / update / delete protected by ownership checks
- Public listing and detail endpoints for buyers
- Analytics endpoints to record views, clicks, and shares
- Input validation using Joi
- Security basics: Helmet, CORS, rate limiting
- Prisma-powered PostgreSQL persistence
- Robust integration testing with Jest & Supertest

---

## 3. Tech stack

- Node.js — runtime
- Express — HTTP layer
- PostgreSQL — primary datastore
- Prisma 7 — type-safe ORM with driver adapters
- @prisma/adapter-pg — driver adapter for PostgreSQL
- jsonwebtoken — JWT auth
- bcrypt — password hashing
- joi — request validation
- helmet, cors, express-rate-limit — security
- morgan — request logging
- Jest & Supertest — testing infrastructure

---

## 4. Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm or yarn
- Docker & Docker Compose
- Git

---

## 5. Installation

```bash
# clone
git clone <repo-url>
cd haple-backend

# install
npm install
```

---

## 6. Environment variables

Create a `.env` in the project root based on `.example.env`:

```env
# Server
PORT=3000
NODE_ENV=development

# Database (Main Dev)
DATABASE_URL="postgresql://haple_user:haple_password@localhost:5435/haple_db"

# Auth
JWT_SECRET="your_secure_jwt_secret"
JWT_EXPIRES_IN="7d"
BCRYPT_ROUNDS=10

# Frontend
FRONTEND_URL=http://localhost:5173
```

---

## 7. Database configuration & Prisma

The project uses Prisma 7 with driver adapters. The configuration is managed in `prisma.config.ts`.
Key models implemented:

- `User` (seller account)
- `Business` (seller profile, linked to user)
- `Category` (seedable catalog)
- `View`, `Click`, `Share` (analytics events)

---

## 8. Run migrations & seeding

### Start Database
The easiest way to start the database is using Docker Compose:
```bash
docker-compose up -d postgres
```

### Apply Migrations
```bash
npx prisma db push
```

### Seeding
Populate the database with initial categories:
```bash
npx prisma db seed
```

---

## 9. Run the app

Development (auto restart using nodemon + ts-node):
```bash
npm run dev
```

Build and start (production):
```bash
npm run build     # compile TypeScript to dist/
npm start         # runs node dist/server.js
```

Useful scripts:
- `build` — compile TypeScript
- `dev` — run dev server with nodemon
- `prisma:generate` — regenerate Prisma client
- `prisma:migrate` — run migrations
- `test` — run all integration tests

---

## 10. API endpoints

### Public
- `GET /api/businesses` - List businesses (supports `?category=` filter)
- `GET /api/businesses/:id` - Get business details
- `POST /api/analytics/view` - Record a view
- `POST /api/analytics/click` - Record a WhatsApp click
- `POST /api/analytics/share` - Record a share event

### Authentication (sellers)
- `POST /api/auth/register` - Create account
- `POST /api/auth/login` - Get access token

### Protected (requires `Authorization: Bearer <token>`)
- `GET /api/businesses/me` - Get seller's business
- `POST /api/businesses` - Create business profile
- `PUT /api/businesses/:id` - Update business
- `DELETE /api/businesses/:id` - Delete business

---

## 11. Folder structure

```
src/
├── config/             # DB instance, Env validation
├── controllers/        # Route handlers
├── middleware/         # Auth, Validation, Errors
├── routes/             # API route definitions
├── validations/        # Joi schemas
├── app.ts              # App entry (no server start)
server.ts               # Server entry point
tests/
├── integration/        # Jest integration tests
├── setup.ts            # Global test setup (DB lifecycle)
prisma/
├── schema.prisma       # Database models
└── seed.ts             # Initial data script
```

---

## 14. How to test the project

### Integration Testing (Jest + Supertest)

1. **Spin up the test database**:
   ```bash
   docker-compose up -d test-db
   ```

2. **Prepare the test schema**:
   ```bash
   export DATABASE_URL="postgresql://haple_test:haple_test@localhost:5436/haple_test"
   npx prisma db push
   ```

3. **Run the tests**:
   ```bash
   npm test
   ```

All tests run in an isolated environment and use `TRUNCATE` to clean tables between test suites.

---

## 15. Next steps / notes

- Implement pagination for business listing.
- Add more granular analytics reporting.
- Enhancing security with more advanced rate limiting.
