# Implementation Plan: Innova Core Features

**Branch**: `001-innova-core-features` | **Date**: 2026-05-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-innova-core-features/spec.md`

## Summary

Build Innova — an internal EPAM web portal where employees submit innovation ideas and admin jury members evaluate them through a fixed pipeline (Submitted → Under Review → Accepted | Rejected). The stack is mandated by the project constitution: React + Vite + TypeScript frontend with Tailwind CSS glassmorphism UI, Node.js + Express REST API backend, SQLite via `better-sqlite3`, JWT authentication, and `multer` for file uploads.

## Technical Context

**Language/Version**: TypeScript 5.x (frontend), Node.js 20+ with JavaScript (backend)

**Primary Dependencies**:
- Frontend: React 18, Vite 5, Tailwind CSS 3, react-router-dom v6
- Backend: Express 4.x, better-sqlite3, jsonwebtoken, bcrypt, multer
- Testing: Vitest + React Testing Library (frontend unit/integration), Vitest (backend unit/integration), Playwright (E2E), Stryker Mutator (mutation)

**Storage**: SQLite via `better-sqlite3` (synchronous driver, single `.db` file in `backend/`)

**Testing**: Vitest (frontend + backend unit/integration), Playwright (E2E), Stryker (mutation ≥75%)

**Target Platform**: Web browser (Chrome, Firefox, Safari, Edge); Node.js 20+ server (Linux/Windows)

**Project Type**: Web application — React SPA frontend + Express REST API backend

**Performance Goals**: API list endpoints <200ms; frontend first meaningful paint <2s

**Constraints**: 10MB max file upload, JWT 8-hour expiry (no auto-refresh), no pagination/search/filter in scope, no email notifications, one-directional status pipeline

**Scale/Scope**: Internal EPAM tool; low to moderate concurrent users; single SQLite database file

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Fixed Technology Stack | ✅ PASS | React+Vite+TS, Tailwind CSS, Node.js+Express, SQLite/better-sqlite3, JWT/bcrypt, multer — all constitution-mandated choices applied |
| II. Minimal Footprint | ✅ PASS | react-router-dom justified (SPA routing, hard to replicate in <30 lines); CORS implemented as custom middleware (~20 lines); all other deps are constitution-mandated or direct necessities |
| III. Visual Design System | ✅ PASS | Glassmorphism surfaces, animated ambient background, spring easing, entrance animations, inline SVG icons — all required and will be enforced per-component |
| IV. Responsive & Adaptive UX | ✅ PASS | Tailwind breakpoints cover 320px/768px/1280px; fluid motion, skeleton placeholders for async content, graceful late content — all required |
| V. Test-First Development | ✅ PASS | Task ordering enforced: write failing test (RED) → implement (GREEN) → refactor; no implementation task without a preceding test task |
| Quality Gates | ✅ PASS | TypeScript strict mode, ESLint zero errors, Prettier enforced, Stryker mutation ≥75%, line coverage ≥80%, branch coverage ≥75% |
| Security | ✅ PASS | bcrypt ≥10 rounds, JWT `exp` claim validated on every protected route, multer MIME + size validation, all SQL parameterized |

**Post-Phase 1 re-check**: All gates remain passing. No constitution violations introduced by the data model or API contracts.

## Project Structure

### Documentation (this feature)

```text
specs/001-innova-core-features/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
│   └── api.md
└── tasks.md             # Phase 2 output (/speckit-tasks command — NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── db/
│   │   ├── schema.sql          # Table definitions (applied at startup)
│   │   ├── seed.js             # Admin seeding script (run once at deploy)
│   │   └── database.js         # better-sqlite3 singleton + init logic
│   ├── middleware/
│   │   ├── auth.js             # JWT validation middleware
│   │   ├── requireAdmin.js     # Role guard middleware
│   │   └── upload.js           # multer config (MIME + size validation)
│   ├── routes/
│   │   ├── auth.js             # POST /api/auth/register, /api/auth/login
│   │   └── ideas.js            # GET/POST /api/ideas, GET /api/ideas/:id, PATCH /api/ideas/:id/status
│   ├── services/
│   │   ├── authService.js      # register, login, token generation
│   │   └── ideaService.js      # list, getById, create, updateStatus
│   └── index.js                # Express app entry point
├── tests/
│   ├── unit/
│   │   ├── authService.test.js
│   │   └── ideaService.test.js
│   └── integration/
│       ├── auth.test.js
│       └── ideas.test.js
├── uploads/                    # Local file storage (gitignored)
├── .env.example
├── package.json
└── vitest.config.js

frontend/
├── src/
│   ├── components/
│   │   ├── ui/                 # Reusable glass primitives (GlassCard, Button, Input, Badge, Skeleton)
│   │   ├── auth/               # LoginForm, RegisterForm
│   │   ├── ideas/              # IdeaCard, IdeaList, IdeaForm, StatusBadge, EvaluationPanel
│   │   └── layout/             # AppShell, AmbientBackground, NavBar
│   ├── pages/
│   │   ├── LoginPage.tsx
│   │   ├── RegisterPage.tsx
│   │   ├── IdeasPage.tsx
│   │   ├── IdeaDetailPage.tsx
│   │   └── SubmitIdeaPage.tsx
│   ├── services/
│   │   └── api.ts              # Typed fetch wrapper for all REST endpoints
│   ├── hooks/
│   │   ├── useAuth.ts          # Auth context + JWT storage
│   │   └── useIdeas.ts         # Idea listing + detail fetching
│   ├── types/
│   │   └── index.ts            # Shared TypeScript interfaces (User, Idea, Evaluation)
│   ├── App.tsx                 # Router setup + ProtectedRoute wrapper
│   └── main.tsx
├── tests/
│   ├── unit/
│   └── integration/
├── package.json
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── vitest.config.ts

tests/
└── e2e/
    ├── auth.spec.ts             # Register, login, logout, redirect
    ├── idea-submission.spec.ts  # Submit idea with/without file
    ├── idea-listing.spec.ts     # Listing visibility, status display
    └── admin-evaluation.spec.ts # Status pipeline, mandatory comment

uploads/                        # Symlinked or served from backend/uploads/ in dev
```

**Structure Decision**: Option 2 (Web application) — separate `backend/` and `frontend/` directories at the repo root with a shared `tests/e2e/` for end-to-end coverage. This cleanly separates concerns, allows independent `package.json` per tier, and mirrors a standard full-stack monorepo layout without requiring a monorepo tool.

## Complexity Tracking

> No constitution violations. This section is not applicable.
