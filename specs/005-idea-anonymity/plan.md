# Implementation Plan: Idea Anonymity

**Branch**: `005-idea-anonymity` | **Date**: 2026-05-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/005-idea-anonymity/spec.md`

## Summary

Hide submitter names from **all users** (employee and admin) on all idea surfaces (list, detail, profile). No user, regardless of role, ever receives a `submitterName` field in idea API responses. Add a server-computed `isOwn: boolean` field to every idea response so the frontend can display a "You" self-indicator on the submitter's own ideas — without exposing any identity information to anyone else.

**Approach**: Pure response-shaping change. No DB migration. `mapRow()` gains a `callerId` parameter and computes `isOwn`. `submitterName` is unconditionally omitted from all API responses (role-based conditional removed). Frontend renders a "You" badge when `idea.isOwn === true`; admin-specific `submitterName` rendering removed.

## Technical Context

**Language/Version**: Node.js 20 (backend), TypeScript 5 (frontend)

**Primary Dependencies**: Express, better-sqlite3 (backend); React 18, Vite, Tailwind CSS (frontend)

**Storage**: SQLite — no schema changes required

**Testing**: Vitest (backend + frontend)

**Target Platform**: Web SPA + REST API

**Project Type**: Web application (frontend + backend)

**Performance Goals**: Standard web app; no new queries added

**Constraints**: No new npm dependencies; minimal code changes (~30 lines)

**Scale/Scope**: Single-tenant internal portal

## Constitution Check

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Fixed Stack | ✅ Pass | No new dependencies; Node.js + Express + React + SQLite |
| II. Minimal Footprint | ✅ Pass | No new libs; ~30 lines total across all changed files |
| III. Visual Design | ✅ Pass | "You" badge uses existing `var(--accent-bg)` token; spring entrance animation |
| IV. Responsive UX | ✅ Pass | Badge is inline text; no layout impact |
| V. Test-First | ✅ Pass | Unit tests written before implementation (RED-GREEN-REFACTOR) |

**Gate result**: All principles satisfied.

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output (/speckit-plan command)
├── data-model.md        # Phase 1 output (/speckit-plan command)
├── quickstart.md        # Phase 1 output (/speckit-plan command)
├── contracts/           # Phase 1 output (/speckit-plan command)
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (affected files only)

```text
backend/
└── src/
    └── services/
        └── ideaService.js          ← mapRow() gains callerId + isOwn; listBySubmitter() updated

frontend/
└── src/
    ├── types/
    │   └── index.ts                ← Idea.isOwn: boolean added
    ├── components/
    │   └── ideas/
    │       └── IdeaCard.tsx        ← "You" badge when idea.isOwn
    └── pages/
        ├── IdeaDetailPage.tsx      ← "You" badge in meta row
        └── ProfileView.tsx         ← "You" in place of submitter name
```
