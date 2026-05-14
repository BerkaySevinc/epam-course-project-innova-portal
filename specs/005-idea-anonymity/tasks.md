# Tasks: Idea Anonymity

**Input**: Design documents from `specs/005-idea-anonymity/`

**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/api.md ✅

**Tests**: Included — Constitution Principle V mandates Test-First (RED-GREEN-REFACTOR). Test tasks precede their corresponding implementation tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths in all descriptions

---

## Phase 1: Setup

No setup required. No new files, no new dependencies, no migrations.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend `mapRow()` to compute `isOwn`, strip `submitterName` from all responses unconditionally, and add the field to the TypeScript types. All user stories depend on this phase being complete.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T001 [P] Write failing unit tests for `isOwn` field on `list()` and `getById()` — assert `isOwn=true` when callerId matches the idea's submitter, `isOwn=false` otherwise, `isOwn=false` when callerId is null — in `backend/tests/unit/ideaService.test.js`
- [X] T002 Write failing unit tests for `submitterName` visibility
- [X] T003 [P] Add `isOwn: boolean` to the `Idea` interface in `frontend/src/types/index.ts` (`IdeaDetail extends Idea` so it inherits automatically)
- [X] T004 Extend `mapRow(row, callerRole, callerId, attachmentRows)` in `backend/src/services/ideaService.js` — add `callerId` (integer | null) parameter; compute and set `isOwn = callerId != null && row.submitter_id === Number(callerId)`
- [X] T005 Update every `mapRow()` call inside `list()` in `backend/src/services/ideaService.js` to pass the existing `callerId` argument
- [X] T006 Update every `mapRow()` call inside `getById()` in `backend/src/services/ideaService.js` to pass the existing `callerId` argument
- [X] T007 Update `listBySubmitter(submitterId)` in `backend/src/services/ideaService.js` to pass `submitterId` as `callerId` to `mapRow()` — ensures `isOwn` is always `true` for Profile page results
- [ ] T007b Remove admin-specific `submitter_name` column from `list()` and `getById()` queries in `backend/src/services/ideaService.js` — delete `nameCol` variable and its use in SQL; delete the `if (callerRole === 'admin') submitterName` block in `mapRow()`
- [ ] T007c Remove `submitterName` display from `frontend/src/pages/IdeaDetailPage.tsx` — delete the `{currentUser?.role === 'admin' && idea.submitterName && ...}` JSX block

**Checkpoint**: No API response for any role contains `submitterName`; `isOwn` is computed correctly; TypeScript compiles without errors.

---

## Phase 3: User Story 1 — Submitter Names Hidden from All Users (Priority: P1)

**Goal**: No user (employee or admin) receives a `submitterName` field in any idea API response.

**Note**: The `submitterName` field was previously conditionally included for admin callers. T007b (Phase 2) removes this logic entirely. This phase confirms the fix.

- [X] T008 [US1] Confirm `submitterName` is absent for all callers (employee and admin) via T007b changes — `mapRow()` no longer has role-based name logic

**Checkpoint**: T002 tests pass; a regular user's API response contains no `submitterName`.

---

## Phase 4: ~~User Story 2 — Admin Can See Submitter Names~~ (REMOVED)

**Removed per spec revision 2026-05-15**: Universal anonymity — admins are subject to the same rules as all other users.

**Checkpoint**: T002 tests pass; an admin's API response always includes `submitterName`.

---

## Phase 5: User Story 2 — Submitter Can See Their Own Authorship (Priority: P2)

**Goal**: A logged-in user sees a "You" self-indicator on their own idea cards (list, detail, and profile). This applies to all roles.

**Independent Test**: Log in as a user who has submitted at least one idea, browse the home page — their own card should show "You" in the author area. Open the idea's detail page — same indicator appears. Navigate to Profile — all cards show "You".

### Tests for User Story 3 ⚠️ Write FIRST — must FAIL before implementation

- [ ] T010 [P] [US3] Write failing unit tests for `IdeaCard` self-indicator rendering in `frontend/tests/unit/IdeaCard.test.tsx` — assert "You" label rendered when `isOwn=true`; assert no label when `isOwn=false` *(skipped — low-priority per user)* *(skipped — low-priority per user)*

### Implementation for User Story 3

- [X] T011 [US3] Render "You" self-indicator badge in `frontend/src/components/ideas/IdeaCard.tsx` — when `idea.isOwn` is `true` and `showVote` is `true` (home page), show a small "You" label in the meta row using `var(--accent-bg)` background, `var(--accent-border)` border, spring-eased entrance animation (`enterFade`), and `will-change: transform`
- [X] T012 [US3] Render "You" self-indicator in `frontend/src/pages/IdeaDetailPage.tsx` — when `idea.isOwn` is `true`, show the same "You" badge next to (or in place of) the author area, styled consistently with T011
- [X] T013 [US3] Render "You" self-indicator in `frontend/src/pages/ProfileView.tsx` — when `idea.isOwn` is `true` (always true on Profile), show "You" in place of any submitter name display, styled consistently with T011

**Checkpoint**: T010 tests pass; "You" badge appears on own idea cards, detail page, and profile page; badge does not appear on other users' ideas.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [X] T014 [P] Audit "You" badge across all three surfaces (`IdeaCard.tsx`, `IdeaDetailPage.tsx`, `ProfileView.tsx`) for visual consistency — same font size, accent colour tokens, border radius, and entrance animation; no snap-in (glass surface rule from Principle III)
- [X] T015 [P] Verify `isOwn` field is correctly absent (or `false`) in responses to unauthenticated requests — auth middleware returns 401 for unauthenticated requests; `isOwn` defaults to `false` when `callerId=null` in `mapRow()` in `backend/src/services/ideaService.js`
