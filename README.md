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
14. How to test the project (manual and automated)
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

---

## 3. Tech stack

- Node.js — runtime
- Express — HTTP layer
- PostgreSQL — primary datastore
- Prisma — type-safe ORM and migrations
- jsonwebtoken for JWT auth
- bcrypt for password hashing
- joi for request validation
- helmet, cors, express-rate-limit for security
- morgan for request logging
- nodemon, TypeScript, ts-node for local development

---

## 4. Prerequisites

- Node.js 18+ (Node 20 recommended)
- npm or yarn
- A running PostgreSQL instance and connection URL
- Git (optional)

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

Create a `.env` in the project root. Example contents:

```env
# Server
PORT=3000
NODE_ENV=development

# Database
DATABASE_URL="postgresql://dbuser:dbpass@localhost:5432/haple_db?schema=public"

# Auth
JWT_SECRET="replace_with_a_long_random_secret"
JWT_EXPIRES_IN="7d"        # e.g. 7d, 24h
SALT_ROUNDS=10             # bcrypt salt rounds (integer)

# Prisma (optional)
# You can override Prisma options here if needed
```

Notes:

- `DATABASE_URL` must be a valid PostgreSQL connection string.
- Keep `JWT_SECRET` safe and never commit `.env` to source control.
- `SALT_ROUNDS` should be an integer. 10 is a reasonable default.

---

## 7. Database configuration & Prisma

Prisma schema file is at `prisma/schema.prisma`. The package.json includes:

```json
"prisma": {
  "schema": "prisma/schema.prisma"
}
```

Key models implemented (summary):

- `User` (seller account)
- `Business` (seller profile, linked to user)
- `Category` (seedable catalog)
- `View`, `Click`, `Share` (analytics events)

Set `DATABASE_URL` in `.env` and then run Prisma commands below.

---

## 8. Run migrations & seeding

Generate Prisma client:

```bash
npx prisma generate
```

Create your first migration and apply it to the database:

```bash
npx prisma migrate dev --name init
```

Open Prisma Studio to browse data:

```bash
npx prisma studio
```

Seeding:

- If you have a `prisma/seed` script configured, run it with:

```bash
npx prisma db seed
```

If no seed script exists yet, create a small script that inserts predefined categories and run it later.

---

## 9. Run the app

Development (auto restart using nodemon + ts-node):

```bash
npm run dev
# nodemon will use ts-node as configured in nodemonConfig
```

Build and start (production):

```bash
npm run build     # compile TypeScript to dist/
npm start         # runs node dist/server.js
```

Useful scripts (from package.json):

- `build` — compile TypeScript
- `start` — production start
- `dev` — run dev server with nodemon
- `prisma:generate` — regenerate Prisma client
- `prisma:migrate` — run migrations
- `prisma:studio` — open database UI

---

## 10. API endpoints (summary + curl examples)

### Public

- `GET /api/businesses`
  - List businesses. Supports `?category=` and `?campus=` filters.
  - Example:

    ```bash
    curl 'http://localhost:3000/api/businesses'
    ```

- `GET /api/businesses/:id`
  - Get full business details. After fetching, frontend should call the analytics endpoint to register a view.
  - Example:

    ```bash
    curl 'http://localhost:3000/api/businesses/<businessId>'
    ```

- `POST /api/analytics/view`
  - Body: `{ "businessId": "<id>" }`
  - Records a view.

- `POST /api/analytics/click`
  - Body: `{ "businessId": "<id>" }`
  - Records a WhatsApp click.

- `POST /api/analytics/share`
  - Body: `{ "businessId": "<id>" }`
  - Records a share event.

### Authentication (sellers)

- `POST /api/auth/register`
  - Body: `{ "email": "...", "password": "..." }`
  - Returns an auth token.

- `POST /api/auth/login`
  - Body: `{ "email": "...", "password": "..." }`
  - Returns JWT on success.

### Protected (require `Authorization: Bearer <token>`)

- `POST /api/businesses`
  - Create business linked to authenticated seller.

- `GET /api/businesses/me`
  - Get authenticated seller's business.

- `PUT /api/businesses/:id`
  - Update business (must be owner).

- `DELETE /api/businesses/:id`
  - Delete business (must be owner).

#### Example: register → create business

1. Register:

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"seller@example.com","password":"StrongPass123"}'
```

Response will contain a JWT. Store it for protected calls.

2. Create a business:

```bash
curl -X POST http://localhost:3000/api/businesses \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <JWT_TOKEN>" \
  -d '{
    "name": "Tunde Snacks",
    "category": "Food",
    "whatsappNumber": "+2348012345678",
    "campusLocation": "Uniport Campus",
    "description": "Plantain chips and suya"
  }'
```

---

## 11. Folder structure

```
haple-backend/
├── src/
│   ├── config/
│   │   ├── database.ts          # Prisma client instance
│   │   └── environment.ts       # Environment variables validation
│   ├── controllers/
│   │   ├── authController.ts    # Register, login
│   │   ├── businessController.ts # CRUD for businesses
│   │   └── analyticsController.ts # Track views, clicks, shares
│   ├── middleware/
│   │   ├── auth.ts              # JWT verification
│   │   ├── validation.ts        # Request validation using Joi
│   │   ├── rateLimiter.ts       # Rate limiting
│   │   └── errorHandler.ts      # Global error handling
│   ├── routes/
│   │   ├── authRoutes.ts
│   │   ├── businessRoutes.ts
│   │   └── analyticsRoutes.ts
│   ├── services/                # Business logic layer (optional)
│   │   ├── authService.ts
│   │   ├── businessService.ts
│   │   └── analyticsService.ts
│   ├── utils/
│   │   ├── jwt.ts               # JWT helpers
│   │   ├── password.ts          # Hashing/comparison
│   │   └── constants.ts         # App constants
│   ├── validations/
│   │   ├── authValidation.ts
│   │   ├── businessValidation.ts
│   │   └── analyticsValidation.ts
│   ├── app.ts                   # Express app setup
│   └── server.ts                # Entry point
├── prisma/
│   ├── schema.prisma            # Database schema
│   └── migrations/              # Auto-generated migration files
├── dist/                        # Compiled JavaScript (generated)
├── .env                         # Environment variables
├── .env.example                 # Example environment variables
├── .dockerignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── README.md
```

---

## 12. Security & validation

- Validate all inputs with Joi schemas before processing.
- Store hashed passwords using bcrypt and `SALT_ROUNDS`.
- Use `helmet()` to add security headers.
- Use CORS with an explicit origin allowlist in production.
- Protect endpoints with rate limiting, especially analytics endpoints to prevent spam.
- Keep JWT secret in environment and rotate it if leaked.

---

## 13. Logging & analytics

- HTTP request logging via morgan.
- Analytics tables (`View`, `Click`, `Share`) store a minimal record with timestamp and businessId.
- Index `businessId` in analytics tables for faster aggregation queries.
- Example metric: total views per business

  ```sql
  SELECT businessId, COUNT(*) AS views
  FROM "View"
  GROUP BY businessId
  ORDER BY views DESC;
  ```

---

## 14. How to test the project

### Manual testing (recommended for MVP)

- Use the curl examples above for quick end-to-end checks.
- Use Postman or Insomnia to run a workflow: register → login → create business → fetch public list → record analytics.
- Use Prisma Studio to inspect DB rows while testing:

  ```bash
  npx prisma studio
  ```

### Automated testing (suggested)

This repo currently has no test runner configured. Recommended stack:

- Jest for test runner
- Supertest for HTTP integration tests
- ts-jest or using `ts-node` for TypeScript test runs

Sample devDependencies to add:

```json
"devDependencies": {
  "jest": "^29.x",
  "supertest": "^6.x",
  "ts-jest": "^29.x",
  "@types/jest": "^29.x"
}
```

Example test structure:

```
tests/
├── auth.test.ts        # register/login flows
├── business.test.ts    # CRUD and ownership checks
└── analytics.test.ts   # event endpoints
```

Minimal integration test example (Jest + Supertest):

```ts
import request from "supertest";
import { app } from "../src/app"; // export app without starting server

describe("Auth", () => {
  it("registers a seller", async () => {
    const res = await request(app)
      .post("/api/auth/register")
      .send({ email: "test@x.com", password: "Pass1234" });
    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty("token");
  });
});
```

Run tests:

```bash
npm test
# or configure a script "test": "jest --runInBand"
```

### CI notes

- In CI, point `DATABASE_URL` to a test database or use a lightweight test container.
- Run `npx prisma migrate deploy` or use an ephemeral database and `prisma migrate dev` then `prisma db seed` before tests.

---

## 15. Next steps / notes

- Add pagination and basic search to `GET /api/businesses`.
- Implement soft deletes and an admin endpoint for moderation.
- Add rate limits per IP and per route for analytics endpoints.
- Add automated seeds and more categories.
- When you provide frontend routes or further validation rules, I can update this README and add specific examples and test cases.
