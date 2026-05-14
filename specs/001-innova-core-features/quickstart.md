# Quickstart: Innova Development Setup

**Phase 1 output** — Local development environment setup guide.

---

## Prerequisites

| Tool | Version | Notes |
|------|---------|-------|
| Node.js | 20+ | LTS recommended |
| npm | 10+ | Bundled with Node 20 |

---

## Repository Layout

```
innova/
├── backend/          # Node.js + Express API
├── frontend/         # React + Vite SPA
├── tests/e2e/        # Playwright end-to-end tests
└── specs/            # Spec Kit documentation
```

---

## Backend Setup

```bash
cd backend
npm install

# Copy environment template
cp .env.example .env
# Edit .env and set:
#   ADMIN_PASSWORD=<choose a strong password>
#   JWT_SECRET=<random 256-bit secret>
#   FRONTEND_URL=http://localhost:5173

# Initialize the database schema and seed admin account
npm run db:seed

# Start the development server (port 3001)
npm run dev
```

The API is now available at `http://localhost:3001`.

### Backend Environment Variables

| Variable        | Required | Default  | Description |
|-----------------|----------|----------|-------------|
| `PORT`          | No       | `3001`   | Express server port |
| `JWT_SECRET`    | Yes      | —        | Secret key for signing JWT tokens (min 32 characters) |
| `ADMIN_PASSWORD`| Yes (seed only) | — | Password for the seeded admin account |
| `FRONTEND_URL`  | No       | `http://localhost:5173` | Allowed CORS origin |
| `DB_PATH`       | No       | `./innova.db` | Path to the SQLite database file |
| `UPLOAD_DIR`    | No       | `./uploads` | Directory for storing uploaded files |

### Backend npm Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start server with hot reload (via `nodemon`) |
| `npm start` | Start server in production mode |
| `npm test` | Run unit + integration tests (Vitest) |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run db:seed` | Apply schema and seed admin accounts |
| `npm run lint` | Run ESLint |

---

## Frontend Setup

```bash
cd frontend
npm install

# Start the Vite development server (port 5173)
npm run dev
```

Open `http://localhost:5173` in your browser.

### Frontend Environment Variables

Create `frontend/.env.local`:

```env
VITE_API_URL=http://localhost:3001/api
```

| Variable       | Default | Description |
|----------------|---------|-------------|
| `VITE_API_URL` | `http://localhost:3001/api` | Base URL for all API calls |

### Frontend npm Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm test` | Run unit + integration tests (Vitest + React Testing Library) |
| `npm run test:coverage` | Run tests with coverage report |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run TypeScript compiler check (no emit) |

---

## End-to-End Tests

```bash
# From the repo root
cd tests/e2e
npm install

# Ensure backend is running on port 3001 and frontend on port 5173, then:
npx playwright test

# Run a specific spec
npx playwright test auth.spec.ts

# Open Playwright UI mode
npx playwright test --ui
```

---

## Mutation Testing

```bash
# Backend
cd backend
npx stryker run

# Frontend
cd frontend
npx stryker run
```

Mutation score must be ≥75% to pass CI. Results are written to `reports/mutation/`.

---

## Development Workflow (TDD)

Per the constitution, all work follows the RED → GREEN → REFACTOR cycle:

1. **RED**: Write a failing test derived from the acceptance scenario in `spec.md`.
2. **GREEN**: Write the minimum code to make the test pass.
3. **REFACTOR**: Clean up code and tests without breaking anything.

Never write implementation code without a preceding failing test.

---

## Default Admin Account

After running `npm run db:seed` in the backend directory, the following admin account is available:

| Field    | Value                         |
|----------|-------------------------------|
| Email    | `admin@epam.com`              |
| Password | Value of `ADMIN_PASSWORD` env |
| Role     | `admin`                       |

---

## Seeding Additional Test Data (Development Only)

To quickly populate the database with sample ideas for development:

```bash
cd backend
npm run db:seed:dev  # Creates sample users and ideas (development environment only)
```

This script is not run in production.

---

## Project Ports Summary

| Service   | Port | URL |
|-----------|------|-----|
| Backend API | 3001 | `http://localhost:3001` |
| Frontend SPA | 5173 | `http://localhost:5173` |
| Uploaded files | 3001 | `http://localhost:3001/uploads/<filename>` |
