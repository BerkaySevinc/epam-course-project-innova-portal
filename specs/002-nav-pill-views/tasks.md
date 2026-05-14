# Tasks: Navigation Pill Switcher Views

**Input**: Design documents from `specs/002-nav-pill-views/`

**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅

**Tests**: Minimal — only critical backend service functions and role-based pill visibility.

**User Stories**:
- **US1** (P1): Navigate Between Views via Pill Switcher
- **US2** (P2): View Personal Profile and Own Ideas
- **US3** (P3): Admin Reviews Ideas via Dedicated Review View

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- Include exact file paths in descriptions

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Add the new TypeScript type and extend the API service layer — prerequisites for all user stories.

- [x] T001 Add `IdeaStats` interface to `frontend/src/types/index.ts`
- [x] T002 [P] Add `getMyIdeas()` function to `frontend/src/services/api.ts` — `GET /api/ideas/mine`
- [x] T003 [P] Add `getIdeaStats()` function to `frontend/src/services/api.ts` — `GET /api/ideas/stats`

---

## Phase 2: Foundational — Backend Endpoints

**Purpose**: Implement the two new API endpoints that US2 and US3 depend on. Must be complete before frontend views are wired up.

**⚠️ CRITICAL**: US2 and US3 frontend work requires these endpoints to exist first.

- [x] T004 Add `listBySubmitter(submitterId)` function to `backend/src/services/ideaService.js` — SQL query filtering by `submitter_id`
- [x] T005 Add `getStats()` function to `backend/src/services/ideaService.js` — SQL `GROUP BY status` with zero-fill for missing statuses
- [x] T006 [P] Add `GET /api/ideas/mine` route to `backend/src/routes/ideas.js` — auth middleware, calls `listBySubmitter(req.user.sub)`
- [x] T007 [P] Add `GET /api/ideas/stats` route to `backend/src/routes/ideas.js` — auth + `requireAdmin` middleware, calls `getStats()`
- [x] T008 [P] Add unit tests for `listBySubmitter()` and `getStats()` in `backend/tests/unit/ideaService.test.js`

**Checkpoint**: Backend endpoints ready — run `npm test` in `backend/` and confirm T008 passes.

---

## Phase 3: User Story 1 — Pill Switcher Navigation (P1) 🎯 MVP

**Goal**: A responsive pill navigation component renders on the main page; all authenticated users can switch between views.

**Independent Test**: Log in as a regular user → main page loads → pill strip visible with "Home" and "Profile" → clicking each pill updates content → "Review" pill absent.

- [x] T009 [US1] Create `frontend/src/components/layout/PillNav.tsx` — renders pills for `home`, `profile`, and conditionally `review` (admin only); accepts `active`, `onChange`, `isAdmin` props; desktop: vertical left column (`md:flex-col`), mobile: horizontal top strip (`flex-row overflow-x-auto`); glassmorphism styling consistent with NavBar
- [x] T010 [US1] ~~Write unit test for `PillNav`~~ — skipped per minimal-test directive
- [x] T011 [US1] Refactor `frontend/src/pages/IdeasPage.tsx` into a view container — add `useState<'home' | 'profile' | 'review'>('home')`, render `PillNav` + conditionally render `HomeView` (existing list content), `ProfileView`, or `ReviewView` based on active state; extract existing idea list JSX into an inline `HomeView` section or keep in-place

---

## Phase 4: User Story 2 — Profile View (P2)

**Goal**: Authenticated users can see their profile info and their own submitted ideas.

**Independent Test**: Log in → switch to Profile pill → user name and email displayed → only own ideas listed → empty state shown when no ideas exist.

- [x] T012 [US2] Add `useMyIdeas()` hook to `frontend/src/hooks/useIdeas.ts` — calls `api.getMyIdeas()`, returns `{ ideas, loading, error }`
- [x] T013 [US2] Create `frontend/src/pages/ProfileView.tsx` — displays `currentUser.name` and `currentUser.email` prominently; renders idea list using `useMyIdeas()`; shows each idea's title and status badge; shows empty-state message ("You haven't submitted any ideas yet.") when list is empty; skeleton placeholders during loading; animated entrance per constitution

---

## Phase 5: User Story 3 — Admin Review View (P3)

**Goal**: Admin users can access a dedicated Review view with status filter tabs and count badges.

**Independent Test**: Log in as admin → Review pill visible → switch to Review → all ideas shown → clicking a status tab filters list → count badge on each tab is accurate → clicking an idea navigates to its detail page.

- [x] T014 [US3] Add `useIdeaStats()` hook to `frontend/src/hooks/useIdeas.ts` — calls `api.getIdeaStats()`, returns `{ stats, loading, error }`
- [x] T015 [US3] Create `frontend/src/pages/ReviewView.tsx` — renders status filter tabs ("All", "Submitted", "Under Review", "Accepted", "Rejected") with count badges from `useIdeaStats()`; default selection is "All" showing full list from `useIdeas()`; filtering updates displayed list client-side; clicking an idea card navigates to `/ideas/:id`; skeleton placeholders during loading; animated entrance per constitution

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Responsive verification, active pill visual state, and constitution compliance check.

- [x] T016 Verify active pill visual distinction in `PillNav.tsx` — active pill uses highlighted glass style (e.g., `bg-white/20` vs `bg-white/5`), spring-eased transition on activation (`transition: background 0.3s var(--spring-easing)`)
- [x] T017 Verify the full layout at ≥320px, ≥768px, ≥1280px breakpoints — pill strip does not overflow at 320px, sidebar does not collapse content at 1280px; update Tailwind classes in `PillNav.tsx` and `IdeasPage.tsx` as needed

---

## Dependencies

```
T001 → T002, T003 (type must exist before api.ts additions)
T002 → T013 (getMyIdeas needed by ProfileView)
T003 → T015 (getIdeaStats needed by ReviewView)
T004 → T006, T008 (service function needed by route and test)
T005 → T007, T008 (service function needed by route and test)
T009 → T010, T011 (PillNav must exist before tests and container integration)
T011 → T013, T015 (IdeasPage container must exist before views slot in)
T012 → T013 (hook needed by ProfileView)
T014 → T015 (hook needed by ReviewView)
T013, T015 → T016, T017 (views must exist before polish)
```

### User Story Completion Order

```
Phase 1 (T001–T003) → Phase 2 (T004–T008) → Phase 3/US1 (T009–T011) → Phase 4/US2 (T012–T013) → Phase 5/US3 (T014–T015) → Phase 6 (T016–T017)
```

US1 can be delivered as MVP (pill renders, home view works) before US2/US3 backend is complete.

### Parallel Opportunities

| Group | Tasks | Condition |
|-------|-------|-----------|
| API service additions | T002, T003 | After T001; independent files (same file but independent functions) |
| Backend routes | T006, T007 | After T004 and T005 respectively |
| Backend tests | T008 | After T004 and T005; parallel with T006, T007 |

---

## Implementation Strategy

1. **MVP** (US1 only): T001 → T009 → T011 — pill renders, home view works, no new backend calls
2. **US2 increment**: T002 → T004 → T006 → T012 → T013 — profile view fully functional
3. **US3 increment**: T003 → T005 → T007 → T014 → T015 — admin review view fully functional
4. **Polish**: T016 → T017

Total tasks: **17** | Backend: 5 impl + 1 test | Frontend: 9 impl + 1 test | Polish: 2
