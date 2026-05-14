# Quickstart: Navigation Pill Switcher Views

**Branch**: `002-nav-pill-views` | **Date**: 2026-05-15

## Prerequisites

- Node.js 20+
- Existing Innova backend and frontend dependencies installed (`npm install` in both `backend/` and `frontend/`)
- SQLite database seeded (`node src/db/seed.js` in `backend/`)

---

## Running the Feature Locally

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
# Runs on http://localhost:3001
```

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
# Runs on http://localhost:5173
```

Navigate to `http://localhost:5173` and log in.

---

## What to Expect

After logging in as a **regular user**:
- The main page shows a **pill navigation** strip at the top (mobile) or left sidebar (desktop).
- Two pills are visible: **Home** and **Profile**.
- **Home** shows the existing all-ideas list.
- **Profile** shows your name, email, and only the ideas you submitted.

After logging in as an **admin** (see seed data for credentials):
- A third pill — **Review** — is visible.
- **Review** shows all ideas with status filter tabs; each tab displays a count badge.
- Clicking an idea in Review navigates to its detail page for evaluation.

---

## Running Tests

```bash
# Backend unit + integration tests
cd backend
npm test

# Frontend unit tests
cd frontend
npm test

# Mutation testing (frontend)
cd frontend
npm run stryker

# Mutation testing (backend)
cd backend
npm run stryker
```

---

## New Files Added by This Feature

| File | Description |
|------|-------------|
| `frontend/src/components/layout/PillNav.tsx` | Pill switcher component |
| `frontend/src/pages/ProfileView.tsx` | Profile + own ideas view |
| `frontend/src/pages/ReviewView.tsx` | Admin review view with status filters |
| `frontend/tests/unit/PillNav.test.tsx` | Unit tests for PillNav |
| `frontend/tests/unit/ProfileView.test.tsx` | Unit tests for ProfileView |
| `frontend/tests/unit/ReviewView.test.tsx` | Unit tests for ReviewView |

## Modified Files

| File | Change |
|------|--------|
| `frontend/src/pages/IdeasPage.tsx` | Becomes the three-view container; hosts PillNav and active view |
| `frontend/src/hooks/useIdeas.ts` | Adds `useMyIdeas()` and `useIdeaStats()` hooks |
| `frontend/src/services/api.ts` | Adds `getMyIdeas()` and `getIdeaStats()` functions |
| `frontend/src/types/index.ts` | Adds `IdeaStats` type |
| `backend/src/routes/ideas.js` | Adds `GET /mine` and `GET /stats` routes |
| `backend/src/services/ideaService.js` | Adds `listBySubmitter()` and `getStats()` functions |
| `backend/tests/unit/ideaService.test.js` | Adds tests for new service functions |
