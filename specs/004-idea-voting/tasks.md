# Tasks: Idea Voting

**Input**: Design documents from `specs/004-idea-voting/`

**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/api.md ✅

**Tests**: Included — constitution Principle V mandates Test-First (RED-GREEN-REFACTOR). Test tasks are written before their corresponding implementation tasks.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)
- Exact file paths in all descriptions

---

## Phase 1: Setup (Migration & Schema)

**Purpose**: Create the `idea_votes` database table. The migration runner in `database.js` applies all `.sql` files in `migrations/` automatically on server start — no manual command needed.

- [ ] T001 Create `backend/src/db/migrations/004-idea-voting.sql` — DDL for `idea_votes` table (id, user_id FK ON DELETE CASCADE, idea_id FK ON DELETE CASCADE, direction CHECK IN ('up','down'), created_at, UNIQUE(user_id, idea_id)); include schema_migrations tracking INSERT
- [ ] T002 Add `idea_votes` table DDL to `backend/src/db/schema.sql` (idempotent `CREATE TABLE IF NOT EXISTS`) for fresh installs

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Extend the backend service query layer and frontend type system to carry `voteScore` and `userVote` on every idea response. All three user stories depend on this being in place first.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T003 [P] Write failing unit tests for extended `list()` and `getById()` service functions — assert `voteScore` is `0` by default and `userVote` is `null` when no votes exist, in `backend/tests/unit/ideaService.test.js`
- [ ] T004 [P] Extend `Idea` interface in `frontend/src/types/index.ts` — add `voteScore: number` and `userVote: 'up' | 'down' | null` fields (`IdeaDetail extends Idea` so it inherits them automatically)
- [ ] T005 Extend `mapRow()` helper in `backend/src/services/ideaService.js` — map `vote_score` SQL column → `voteScore` (default `0`) and `user_vote` SQL column → `userVote` (default `null`)
- [ ] T006 Extend `ideaService.list()` SQL query in `backend/src/services/ideaService.js` — add `LEFT JOIN idea_votes v ON v.idea_id = i.id`, `COALESCE(SUM(CASE WHEN v.direction='up' THEN 1 WHEN v.direction='down' THEN -1 ELSE 0 END), 0) AS vote_score`, `MAX(CASE WHEN v.user_id=? THEN v.direction ELSE NULL END) AS user_vote`, bind caller's userId as parameter; add `GROUP BY i.id`
- [ ] T007 Extend `ideaService.getById()` SQL query in `backend/src/services/ideaService.js` — same LEFT JOIN, vote_score and user_vote columns, bind userId parameter

**Checkpoint**: `list()` and `getById()` return `voteScore: 0` and `userVote: null` on all ideas; T003 tests pass; TypeScript compiles.

---

## Phase 3: User Story 3 — View Aggregate Vote Score (Priority: P1)

**Goal**: Any visitor can see the net vote score on each idea card and on the detail page. Score reflects all votes from all users. No voting interaction yet — display only.

**Independent Test**: Seed two upvotes and one downvote for a single idea via direct DB insert; call `GET /api/ideas`; assert the card shows `voteScore: 1`. Can be tested without any vote routes being implemented.

### Tests for User Story 3 ⚠️ Write FIRST — must FAIL before implementation

- [ ] T008 [P] [US3] Write failing unit tests for `VoteWidget` score display in `frontend/tests/unit/VoteWidget.test.tsx` — renders upvote button (▲), score value, downvote button (▼); shows `0` when voteScore is 0; renders large scores with k-abbreviation (1200 → "1.2k")
- [ ] T009 [P] [US3] Write failing integration test in `backend/tests/integration/ideas.test.js` — `GET /api/ideas` response includes `voteScore` and `userVote` fields on each idea

### Implementation for User Story 3

- [ ] T010 [US3] Create `frontend/src/components/ideas/VoteWidget.tsx` — display-only component: vertical stack (▲ SVG icon, net score, ▼ SVG icon), glassmorphism surface (`var(--glass-bg)`, `backdrop-filter: blur`), spring-eased entrance animation, `will-change: transform` at mount; accept props `voteScore`, `userVote`, `onUpvote?`, `onDownvote?`, `onRetract?` (all optional for now)
- [ ] T011 [US3] Integrate `VoteWidget` into `frontend/src/components/ideas/IdeaCard.tsx` — place widget in a flex row to the left of card content (Reddit-style); pass `voteScore={idea.voteScore}` and `userVote={idea.userVote}`; card layout shifts from single column to `flex-row gap-3`
- [ ] T012 [US3] Integrate `VoteWidget` into `frontend/src/pages/IdeaDetailPage.tsx` — embed above the idea title section; pass `voteScore` and `userVote` from loaded idea

**Checkpoint**: Vote score appears on every card and on the detail page; T008 and T009 tests pass.

---

## Phase 4: User Story 1 — Cast a Vote (Priority: P1) 🎯 MVP

**Goal**: Authenticated users can upvote or downvote any idea. The score updates immediately in the UI (optimistic update). Score rolls back and an error message appears if the server call fails.

**Independent Test**: Log in as a user, click ▲ on a card, assert score increments by 1 and the upvote button becomes active (highlighted). Verify via `GET /api/ideas` that the new score is persisted.

### Tests for User Story 1 ⚠️ Write FIRST — must FAIL before implementation

- [ ] T013 [P] [US1] Write failing unit tests for `castVote()` in `backend/tests/unit/ideaService.test.js` — new upvote increases voteScore by 1; new downvote decreases by 1; second call with same direction is idempotent (score unchanged); calling with opposite direction updates row (INSERT OR REPLACE semantics)
- [ ] T014 [P] [US1] Write failing integration tests for `POST /api/ideas/:id/vote` in `backend/tests/integration/ideas.test.js` — `201`/`200` with `{ voteScore, userVote }` body; `400` on missing direction; `401` without token; `404` on unknown idea ID
- [ ] T015 [P] [US1] Write failing unit tests for VoteWidget upvote click in `frontend/tests/unit/VoteWidget.test.tsx` — click ▲ calls `onUpvote`; upvote button gets active CSS class; score increments optimistically; `onDownvote` is not called

### Implementation for User Story 1

- [ ] T016 [US1] Implement `castVote(userId, ideaId, direction)` in `backend/src/services/ideaService.js` — `INSERT OR REPLACE INTO idea_votes (user_id, idea_id, direction) VALUES (?, ?, ?)`; then re-query aggregated `vote_score` and `user_vote` for the response; throw 404 if idea does not exist
- [ ] T017 [US1] Add `POST /api/ideas/:id/vote` route to `backend/src/routes/ideas.js` — requires `authMiddleware`; validate `req.body.direction` is `'up'` or `'down'` (400 otherwise); call `ideaService.castVote(req.user.sub, id, direction)`; respond `200 { voteScore, userVote }`
- [ ] T018 [US1] Add `castVote(ideaId: number, direction: 'up' | 'down')` to `frontend/src/services/api.ts` — `POST /ideas/${ideaId}/vote` with JSON body `{ direction }`; return `{ voteScore: number; userVote: 'up' | 'down' }` 
- [ ] T019 [US1] Extend `VoteWidget.tsx` in `frontend/src/components/ideas/VoteWidget.tsx` with click handlers — on ▲/▼ click: apply optimistic state update (increment/decrement local score, set userVote); call `castVote()`; on API error revert to previous state and show inline error message; apply active highlight (Tailwind `text-violet-400` + `scale-110`) to the active button with spring transition

**Checkpoint**: Authenticated users can upvote and downvote; score persists after page reload; T013, T014, T015 tests pass.

---

## Phase 5: User Story 2 — Change or Retract a Vote (Priority: P2)

**Goal**: Users who have already voted can click the same button again to retract their vote (score returns to neutral) or click the opposite button to switch direction (score shifts by 2).

**Independent Test**: Cast an upvote on an idea (score = 1); click ▲ again — assert score returns to 0 and no button is highlighted. Then cast an upvote (score = 1); click ▼ — assert score becomes −1 and ▼ is highlighted.

### Tests for User Story 2 ⚠️ Write FIRST — must FAIL before implementation

- [ ] T020 [P] [US2] Write failing unit tests for `retractVote()` in `backend/tests/unit/ideaService.test.js` — removes the vote row; voteScore decreases by 1 (upvote retracted) or increases by 1 (downvote retracted); calling on non-existent vote is a no-op (no error)
- [ ] T021 [P] [US2] Write failing integration tests for `DELETE /api/ideas/:id/vote` in `backend/tests/integration/ideas.test.js` — `200 { voteScore, userVote: null }`; `401` without token; `404` on unknown idea; no error if no vote existed
- [ ] T022 [P] [US2] Write failing unit tests for vote-switch and retract in `frontend/tests/unit/VoteWidget.test.tsx` — click active ▲ calls `onRetract`, score decrements by 1, button returns to inactive; click ▼ when ▲ is active calls `onDownvote`, score shifts −2, ▼ becomes active

### Implementation for User Story 2

- [ ] T023 [US2] Implement `retractVote(userId, ideaId)` in `backend/src/services/ideaService.js` — `DELETE FROM idea_votes WHERE user_id=? AND idea_id=?`; re-query aggregated score; return `{ voteScore, userVote: null }` 
- [ ] T024 [US2] Add `DELETE /api/ideas/:id/vote` route to `backend/src/routes/ideas.js` — requires `authMiddleware`; call `ideaService.retractVote(req.user.sub, id)`; respond `200 { voteScore, userVote: null }`
- [ ] T025 [US2] Add `retractVote(ideaId: number)` to `frontend/src/services/api.ts` — `DELETE /ideas/${ideaId}/vote`; return `{ voteScore: number; userVote: null }`
- [ ] T026 [US2] Extend `VoteWidget.tsx` vote-state machine in `frontend/src/components/ideas/VoteWidget.tsx` — clicking the currently-active button calls `retractVote()` (optimistic −1 or +1); clicking the opposite button calls `castVote()` with new direction (optimistic shift ±2); both paths apply optimistic update with rollback on error

**Checkpoint**: Users can retract and switch votes; all T020, T021, T022 tests pass; US1 and US2 both work independently.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Unauthenticated user experience, score abbreviation, and mutation testing gate.

- [ ] T027 [P] Create `frontend/src/components/ideas/VoteToast.tsx` — glassmorphism inline toast ("You must be logged in to vote" + "Log in" link button); spring-animated slide-in from bottom; auto-dismisses after 4 seconds; `will-change: transform` to prevent compositing snap
- [ ] T028 Wire `VoteToast` into `VoteWidget.tsx` in `frontend/src/components/ideas/VoteWidget.tsx` — when `isAuthenticated` prop is `false` and a vote button is clicked, show `VoteToast` instead of calling the vote API; pass `isAuthenticated` as a prop from `IdeaCard.tsx` and `IdeaDetailPage.tsx`
- [ ] T029 [P] Add score abbreviation utility to `frontend/src/components/ideas/VoteWidget.tsx` — format score ≥1000 as `"1k"`, ≥10000 as `"10k"` (e.g. 12400 → `"12.4k"`) to prevent layout overflow
- [ ] T030 Run Stryker mutation tests on `backend/src/services/ideaService.js` vote functions — confirm mutation score ≥75%; fix any failing mutation gaps
- [ ] T031 Run Stryker mutation tests on `frontend/src/components/ideas/VoteWidget.tsx` — confirm mutation score ≥75%; fix any failing mutation gaps

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — **BLOCKS all user stories**
- **US3 (Phase 3)**: Depends on Foundational — read-only display path; no vote routes needed
- **US1 (Phase 4)**: Depends on Foundational (and US3 for VoteWidget component base)
- **US2 (Phase 5)**: Depends on US1 (retract/switch extend the vote-state machine)
- **Polish (Phase 6)**: Depends on US1 + US2 complete

### User Story Dependencies

```
Phase 1 (Setup)
    └── Phase 2 (Foundational)
            ├── Phase 3 (US3 — View Score)        [can start independently]
            │       └── Phase 4 (US1 — Cast Vote) [builds on VoteWidget from US3]
            │               └── Phase 5 (US2 — Change/Retract)
            └── Phase 6 (Polish)                   [after US1 + US2]
```

### Within Each Phase

1. Write tests FIRST — confirm RED (failing) before writing implementation
2. Write implementation — confirm GREEN (passing)
3. Refactor — confirm tests still GREEN

### Parallel Opportunities

- T003 and T004 (Foundational) can run in parallel (different files)
- T008 and T009 (US3 tests) can run in parallel
- T013, T014, T015 (US1 tests) can all run in parallel
- T020, T021, T022 (US2 tests) can all run in parallel
- T027 and T029 (Polish) can run in parallel
- T030 and T031 (mutation tests) can run in parallel

---

## Parallel Example: User Story 1

```
[Start US1 after Foundational complete]
    │
    ├── [T013] Write castVote() unit tests     ─┐
    ├── [T014] Write POST route integration tests ─┤ All parallel
    └── [T015] Write VoteWidget click unit tests  ─┘
          │
          ▼ (all RED — confirmed failing)
    │
    ├── [T016] Implement castVote() service
    ├── [T017] Add POST route            ← depends on T016
    ├── [T018] Add castVote() to api.ts  ← parallel with T016/T017
    └── [T019] Extend VoteWidget         ← depends on T018
          │
          ▼ (all GREEN — tests pass)
    [US1 Checkpoint: cast a vote end-to-end works]
```

---

## Implementation Strategy

**MVP Scope (deliver value fastest)**:

1. Complete Phases 1–3 (Setup + Foundational + US3). Users can see vote scores immediately — no voting yet.
2. Add Phase 4 (US1 — Cast a Vote). Full voting round-trip works.
3. Add Phase 5 (US2 — Change/Retract). Full vote lifecycle complete.
4. Polish (Phase 6). UX hardened for unauthenticated users; mutation score gate met.

**Why this order**: Displaying scores (US3) is independently testable and delivers social-proof value even before voting works. US1 then adds the write path. US2 completes the state machine.
