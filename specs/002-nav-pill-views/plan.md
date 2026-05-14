# Implementation Plan: Navigation Pill Switcher Views

**Branch**: `002-nav-pill-views` | **Date**: 2026-05-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/002-nav-pill-views/spec.md`

## Summary

Add a pill-style navigation switcher to the main page with three role-aware views: Home (all ideas), Profile (current user's info + own ideas), and Review (admin-only, full idea listing with status-filter tabs and count badges). Two new backend API endpoints support this feature. No routing changes are required; view state is managed client-side.

## Technical Context

**Language/Version**: TypeScript 5 (frontend), Node.js 20 + ES modules (backend)

**Primary Dependencies**: React 18, Vite, Tailwind CSS, React Router v6, Express, better-sqlite3, JWT

**Storage**: SQLite via better-sqlite3 (existing database, two new query patterns)

**Testing**: Vitest + React Testing Library (frontend unit), Vitest (backend unit/integration), Playwright (E2E), Stryker (mutation)

**Target Platform**: Web (desktop ≥1280px, tablet ≥768px, mobile ≥320px)

**Project Type**: Web application (fullstack — React SPA + Express REST API)

**Performance Goals**: View switch < 1 second (client-side state only for Home↔Profile; API call for Review on first open). API list endpoints < 200ms.

**Constraints**: No new npm dependencies permitted (Principle II). No URL routing per view (spec assumption). Admin-only endpoints enforced server-side.

**Scale/Scope**: Single-team internal portal; small-to-medium user base; no pagination required in this feature.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Fixed Stack (React+Vite, Tailwind, Express, SQLite, JWT) | ✅ Pass | No new stack choices introduced |
| II. Minimal Footprint | ✅ Pass | No new dependencies; pure Tailwind + native React state |
| III. Visual Design System (glassmorphism, spring easing, animated entrances) | ✅ Pass | PillNav and new views must follow design system; verified in Phase 1 |
| IV. Responsive & Adaptive UX (≥320px, fluid motion, graceful late content) | ✅ Pass | Pill reflows to horizontal on mobile; skeleton placeholders for async data |
| V. Test-First Development (RED-GREEN-REFACTOR) | ✅ Pass | Tests derived from spec acceptance scenarios before implementation |

No violations. Complexity Tracking table omitted.

## Project Structure

### Documentation (this feature)

```text
specs/002-nav-pill-views/
├── plan.md              ← this file
├── research.md          ← Phase 0 output
├── data-model.md        ← Phase 1 output
├── quickstart.md        ← Phase 1 output
├── contracts/
│   └── api.md           ← Phase 1 output
└── tasks.md             ← Phase 2 output (speckit-tasks)
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── routes/
│   │   └── ideas.js             ← add GET /mine and GET /stats routes
│   └── services/
│       └── ideaService.js       ← add listBySubmitter() and getStats()
└── tests/
    ├── unit/
    │   └── ideaService.test.js  ← add tests for new service functions
    └── integration/
        └── auth.test.js         ← existing (no change)

frontend/
├── src/
│   ├── components/
│   │   └── layout/
│   │       └── PillNav.tsx      ← new: pill switcher component
│   ├── pages/
│   │   ├── IdeasPage.tsx        ← modify: become view container
│   │   ├── ProfileView.tsx      ← new: profile + own ideas view
│   │   └── ReviewView.tsx       ← new: admin review view
│   ├── hooks/
│   │   └── useIdeas.ts          ← add useMyIdeas(), useIdeaStats()
│   ├── services/
│   │   └── api.ts               ← add getMyIdeas(), getIdeaStats()
│   └── types/
│       └── index.ts             ← add IdeaStats type
└── tests/
    └── unit/
        ├── PillNav.test.tsx     ← new
        ├── ProfileView.test.tsx ← new
        └── ReviewView.test.tsx  ← new
```
