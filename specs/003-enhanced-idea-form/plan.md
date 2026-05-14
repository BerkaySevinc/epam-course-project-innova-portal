# Implementation Plan: Enhanced Idea Submission Form

**Branch**: `003-enhanced-idea-form` | **Date**: 2026-05-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/003-enhanced-idea-form/spec.md`

## Summary

Extend the idea submission form to support up to 5 multi-media attachments (images and documents) and introduce draft management — allowing users to save, resume, and submit ideas across sessions, with a 30-second auto-save debounce. A new `idea_attachments` table holds per-file metadata; the `ideas` table gains a `'Draft'` status value and a nullable `submitted_at`. Four new/modified API endpoints expose these capabilities. Frontend changes add multi-file input, a Save Draft button, draft resumption flow, and auto-save logic.

## Technical Context

**Language/Version**: TypeScript 5 (frontend), Node.js 20 + ES modules (backend)

**Primary Dependencies**: React 18, Vite, Tailwind CSS, Express, better-sqlite3, JWT, Multer

**Storage**: SQLite via better-sqlite3 — schema migration adds `idea_attachments` table; modifies `ideas` table CHECK constraint and `submitted_at` nullability

**Testing**: Vitest + React Testing Library (frontend unit), Vitest (backend unit/integration), Playwright (E2E), Stryker (mutation)

**Target Platform**: Web (desktop ≥1280px, tablet ≥768px, mobile ≥320px)

**Project Type**: Web application (fullstack — React SPA + Express REST API)

**Performance Goals**: Form auto-save round-trip < 300ms. Multi-file upload < 5 seconds for 5 × 10 MB. API list/detail endpoints < 200ms.

**Constraints**: No new npm dependencies (Principle II). Max 5 files per idea, 10 MB per file — enforced at middleware and service layers. Drafts invisible to admins and other employees (service-layer filtering).

**Scale/Scope**: Single-team internal portal; small-to-medium user base; no pagination for attachments required.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Fixed Stack (React+Vite, Tailwind, Express, SQLite, JWT, Multer) | ✅ Pass | No new stack choices; Multer already used for uploads |
| II. Minimal Footprint | ✅ Pass | No new dependencies; `multer.array()` is built-in; `image/webp` is a MIME string addition |
| III. Visual Design System (glassmorphism, spring easing, animated entrances) | ✅ Pass | Multi-file list, draft badge, and new form buttons must follow design system |
| IV. Responsive & Adaptive UX (≥320px, fluid motion, graceful late content) | ✅ Pass | File list and draft resume must reflow on mobile; form state must animate in |
| V. Test-First Development (RED-GREEN-REFACTOR) | ✅ Pass | Tests derived from spec acceptance scenarios; written before implementation |

No violations. Complexity Tracking table omitted.

## Project Structure

### Documentation (this feature)

```text
specs/003-enhanced-idea-form/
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
│   │   ├── schema.sql                     ← extend status enum; nullable submitted_at; add idea_attachments
│   │   ├── seed.js                        ← update seed to reflect schema changes
│   │   └── migrations/
│   │       └── 003-enhanced-idea-form.sql ← new: live-database migration script
│   ├── middleware/
│   │   └── upload.js                      ← add image/webp; export uploadArray (multer.array)
│   ├── routes/
│   │   └── ideas.js                       ← add PATCH /:id, DELETE /:id, DELETE /:id/attachments/:aid
│   └── services/
│       └── ideaService.js                 ← update create; add update, submit, deleteDraft, removeAttachment
└── tests/
    ├── unit/
    │   └── ideaService.test.js            ← add tests for new/modified service functions
    └── integration/
        └── ideas.test.js                  ← new: integration tests for new routes

frontend/
├── src/
│   ├── components/
│   │   └── ideas/
│   │       ├── IdeaForm.tsx               ← multi-file input; Save Draft / Submit buttons; auto-save
│   │       └── IdeaCard.tsx               ← Draft status badge
│   ├── pages/
│   │   ├── SubmitIdeaPage.tsx             ← accept draftId; load draft on mount
│   │   └── ProfileView.tsx               ← resume / delete actions for drafts
│   ├── services/
│   │   └── api.ts                         ← add updateDraft, submitDraft, deleteDraft, removeAttachment
│   └── types/
│       └── index.ts                       ← extend Idea status; add Attachment type; extend IdeaDetail
└── tests/
    ├── unit/
    │   ├── IdeaForm.test.tsx              ← new: multi-file, draft save, auto-save, validation
    │   └── IdeaCard.test.tsx             ← add draft badge test
    └── integration/
        └── submitIdeaFlow.test.tsx        ← new: end-to-end form → draft → submit flow
```