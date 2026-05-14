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

**Purpose**: Extend `mapRow()` to compute `isOwn` and add the field to the TypeScript types. All three user stories depend on this phase being complete.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T001 [P] Write failing unit tests for `isOwn` field on `list()` and `getById()` — assert `isOwn=true` when callerId matches the idea's submitter, `isOwn=false` otherwise, `isOwn=false` when callerId is null — in `backend/tests/unit/ideaService.test.js`
- [ ] T002 [P] Write failing unit tests for `submitterName` visibility — assert field is present for admin callers and absent for non-admin callers — in `backend/tests/unit/ideaService.test.js`
- [ ] T003 [P] Add `isOwn: boolean` to the `Idea` interface in `frontend/src/types/index.ts` (`IdeaDetail extends Idea` so it inherits automatically)
- [ ] T004 Extend `mapRow(row, callerRole, callerId, attachmentRows)` in `backend/src/services/ideaService.js` — add `callerId` (integer | null) parameter; compute and set `isOwn = callerId != null && row.user_id === callerId`
- [ ] T005 Update every `mapRow()` call inside `list()` in `backend/src/services/ideaService.js` to pass the existing `callerId` argument
- [ ] T006 Update every `mapRow()` call inside `getById()` in `backend/src/services/ideaService.js` to pass the existing `callerId` argument
- [ ] T007 Update `listBySubmitter(submitterId)` in `backend/src/services/ideaService.js` to pass `submitterId` as `callerId` to `mapRow()` — ensures `isOwn` is always `true` for Profile page results

**Checkpoint**: `list()` and `getById()` return `isOwn: true/false` correctly; T001 and T002 tests pass green; TypeScript compiles without errors.

---

## Phase 3: User Story 1 — Submitter Names Hidden from Regular Users (Priority: P1)

**Goal**: Regular (non-admin) users receive no `submitterName` field in any idea API response.

**Independent Test**: Log in as a regular user, call `GET /api/ideas` and inspect the raw API response — no idea object should contain a `submitterName` key. Can be tested without any frontend changes.

**Note**: The `submitterName` omission for non-admin callers is already implemented in `mapRow()` (existing code). This phase's task is to verify and document with a passing test — no new implementation code is required.

- [ ] T008 [US1] Confirm T002 tests pass green with no code changes needed — `submitterName` is absent for non-admin callers in `list()` and `getById()` via existing `mapRow()` logic in `backend/src/services/ideaService.js`

**Checkpoint**: T002 tests pass; a regular user's API response contains no `submitterName`.

---

## Phase 4: User Story 2 — Admin Can See Submitter Names (Priority: P2)

**Goal**: Admin users receive `submitterName` on all idea responses.

**Independent Test**: Log in as an admin, call `GET /api/ideas` and inspect the raw response — every idea object that has a submitter should include `submitterName`. Can be tested independently of Phase 3.

**Note**: Admin visibility is also already implemented in `mapRow()`. This phase confirms the existing behaviour with a passing test.

- [ ] T009 [US2] Confirm T002 tests pass green with no code changes needed — `submitterName` is present for admin callers in `list()` and `getById()` via existing `mapRow()` logic in `backend/src/services/ideaService.js`

**Checkpoint**: T002 tests pass; an admin's API response always includes `submitterName`.

---

## Phase 5: User Story 3 — Submitter Can See Their Own Authorship (Priority: P3)

**Goal**: A logged-in user sees a "You" self-indicator on their own idea cards (list, detail, and profile) instead of a name, while other users see nothing.

**Independent Test**: Log in as a user who has submitted at least one idea, browse the home page — their own card should show "You" in the author area. Open the idea's detail page — same indicator appears. Navigate to Profile — all cards show "You".

### Tests for User Story 3 ⚠️ Write FIRST — must FAIL before implementation

- [ ] T010 [P] [US3] Write failing unit tests for `IdeaCard` self-indicator rendering in `frontend/tests/unit/IdeaCard.test.tsx` — assert "You" label rendered when `isOwn=true`; assert no label when `isOwn=false`

### Implementation for User Story 3

- [ ] T011 [US3] Render "You" self-indicator badge in `frontend/src/components/ideas/IdeaCard.tsx` — when `idea.isOwn` is `true` and `showVote` is `true` (home page), show a small "You" label in the meta row using `var(--accent-bg)` background, `var(--accent-border)` border, spring-eased entrance animation (`enterFade`), and `will-change: transform`
- [ ] T012 [US3] Render "You" self-indicator in `frontend/src/pages/IdeaDetailPage.tsx` — when `idea.isOwn` is `true`, show the same "You" badge next to (or in place of) the author area, styled consistently with T011
- [ ] T013 [US3] Render "You" self-indicator in `frontend/src/pages/ProfileView.tsx` — when `idea.isOwn` is `true` (always true on Profile), show "You" in place of any submitter name display, styled consistently with T011

**Checkpoint**: T010 tests pass; "You" badge appears on own idea cards, detail page, and profile page; badge does not appear on other users' ideas.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [ ] T014 [P] Audit "You" badge across all three surfaces (`IdeaCard.tsx`, `IdeaDetailPage.tsx`, `ProfileView.tsx`) for visual consistency — same font size, accent colour tokens, border radius, and entrance animation; no snap-in (glass surface rule from Principle III)
- [ ] T015 [P] Verify `isOwn` field is correctly absent (or `false`) in responses to unauthenticated requests — confirm `GET /api/ideas` without a JWT token returns `isOwn: false` on all ideas in `backend/src/routes/ideas.js`
