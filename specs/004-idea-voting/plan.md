# Implementation Plan: Idea Voting

**Branch**: `004-idea-voting` | **Date**: 2026-05-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/004-idea-voting/spec.md`

## Summary

Add Reddit-style upvote/downvote voting to every idea card. A new `idea_votes` table records each user's vote direction per idea (unique per user–idea pair). The net score (upvotes − downvotes) is aggregated in SQL and included in every idea list/detail response. The current user's own vote state is also returned so the UI can highlight the active button. Authenticated users can cast, switch, or retract votes via a single `POST /api/ideas/:id/vote` endpoint (upsert semantics) and a `DELETE /api/ideas/:id/vote` endpoint (retract). Unauthenticated users see scores but receive an inline toast when they attempt to vote. All vote authorship remains anonymous — never exposed via any API response.

## Technical Context

**Language/Version**: TypeScript 5 (frontend), Node.js 20 + ES modules (backend)

**Primary Dependencies**: React 18, Vite, Tailwind CSS, Express, better-sqlite3, JWT

**Storage**: SQLite via better-sqlite3 — new migration adds `idea_votes` table; `list()` and `getById()` queries extended to include `vote_score` and `user_vote` derived columns

**Testing**: Vitest + React Testing Library (frontend unit), Vitest (backend unit/integration), Playwright (E2E), Stryker (mutation)

**Target Platform**: Web (desktop ≥1280px, tablet ≥768px, mobile ≥320px)

**Project Type**: Web application (fullstack — React SPA + Express REST API)

**Performance Goals**: Vote API round-trip < 200ms. Idea list response (including vote aggregation) < 200ms. Optimistic UI update < 50ms (local state only).

**Constraints**: No new npm dependencies (Principle II). Vote authorship never exposed. List order unchanged (submission date; no score-based sort). Voting controls on admin review panel are out of scope.

**Scale/Scope**: Single-team internal portal; small-to-medium user base. Vote aggregation via SQL SUM — no caching layer needed at this scale.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Fixed Stack (React+Vite, Tailwind, Express, SQLite, JWT, Multer) | ✅ Pass | No new stack choices; existing auth and DB driver reused |
| II. Minimal Footprint | ✅ Pass | No new dependencies; vote aggregation is a SQL GROUP BY; toast is a native CSS component |
| III. Visual Design System (glassmorphism, spring easing, animated entrances) | ✅ Pass | Vote widget must use spring-eased transitions on score change and button active state; inline toast must animate in/out |
| IV. Responsive & Adaptive UX (≥320px, fluid motion, graceful late content) | ✅ Pass | Vote widget reflows vertically on card at all breakpoints; score animates in once data loads |
| V. Test-First Development (RED-GREEN-REFACTOR) | ✅ Pass | Tests derived from spec acceptance scenarios; written before implementation |

No violations. Complexity Tracking table omitted.

## Project Structure

### Documentation (this feature)

```text
specs/004-idea-voting/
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
│   ├── db/
│   │   ├── schema.sql                      ← add idea_votes table definition
│   │   └── migrations/
│   │       └── 004-idea-voting.sql         ← new: creates idea_votes; extends list queries
│   ├── routes/
│   │   └── ideas.js                        ← add POST /:id/vote, DELETE /:id/vote
│   └── services/
│       └── ideaService.js                  ← extend list()/getById() with vote fields; add castVote(), retractVote()
└── tests/
    ├── unit/
    │   └── ideaService.test.js             ← add tests for castVote, retractVote, vote aggregation in list/getById
    └── integration/
        └── ideas.test.js                   ← add integration tests for POST/DELETE /:id/vote routes

frontend/
├── src/
│   ├── types/
│   │   └── index.ts                        ← extend Idea/IdeaDetail with voteScore, userVote fields
│   ├── services/
│   │   └── api.ts                          ← add castVote(), retractVote() API functions
│   ├── components/
│   │   └── ideas/
│   │       ├── IdeaCard.tsx                ← add VoteWidget; optimistic update logic
│   │       ├── VoteWidget.tsx              ← new: upvote/downvote buttons + score display
│   │       └── VoteToast.tsx               ← new: inline "log in to vote" toast for unauth users
│   └── pages/
│       └── IdeaDetailPage.tsx              ← embed VoteWidget in detail view
└── tests/
    └── unit/
        └── VoteWidget.test.tsx             ← tests for vote states, optimistic update, toast trigger
```

**Structure Decision**: Web application (Option 2). All new source files follow the existing `backend/src/` and `frontend/src/` layout established in features 001–003.
