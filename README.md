# Innova — Project Journal

> This document is intended for project inspectors. It provides a complete, chronological record of every step taken throughout the project.

<br>

---

<br>

## Course Phase Coverage

| Spec | Description | Course Phases |
|------|-------------|---------------|
| [001-innova-core-features](specs/001-innova-core-features/) | User Management, Idea Submission, Evaluation Workflow | Phase 1, Phase 2 |
| [002-nav-pill-views](specs/002-nav-pill-views/) | Navigation & Pill Views | Phase 1 |
| [003-enhanced-idea-form](specs/003-enhanced-idea-form/) | Multi-Media Support & Draft Management | Phase 3, Phase 4 |
| [004-idea-voting](specs/004-idea-voting/) | Scoring System (Reddit-style Voting) | Phase 7 |
| [005-idea-anonymity](specs/005-idea-anonymity/) | Blind Review (Idea Anonymity) | Phase 6 |

<br>

---

<br>

# Step Log

## Step 1

**Description:** Providing context via AGENTS.md to keep a record of every prompt and important step.

**Prompt:**
Create `AGENTS.md` with a rule that designates `README.md` as a cumulative step log. The rule specifies: appending a numbered, English-language entry after each user message; correcting grammar, spelling, and phrasing while preserving full intent; and supporting management operations (add, delete, replace) on existing entries without logging the management messages themselves.

<br>

---

<br>

## Step 2

**Description:** Redirecting from `CLAUDE.md` to `AGENTS.md` since both Claude and Copilot are being used.

**Prompt:**
Create a `CLAUDE.md` file in the project root containing a single line: `@AGENTS.md`, which instructs Claude Code to import the agent rules defined in `AGENTS.md`.

<br>

---

<br>

## Step 3

Add a short description below the README heading clarifying that this log is intended for project inspectors.

<br>

---

<br>

## Step 4

**Description:** Spec Kit installation.

Initialized Spec Kit in the project using the `specify init --here` command.

<br>

---

<br>

## Step 5

**Description:** A detailed constitution prompt aligned with the testing best practices taught in the course.

**Prompt:**
/speckit-constitution

The project is called Innova — an internal innovation portal for EPAM employees to submit ideas and for selected jury members to evaluate them.

The project must use React + Vite for the frontend, Tailwind CSS for styling, Node.js + Express for the backend, SQLite as the database with better-sqlite3 as the driver, JWT + bcrypt for authentication, and Multer for local file uploads.

- **Minimal Dependencies**: No unnecessary external libraries; every dependency must be justified. Prefer native browser APIs and CSS.
- **Responsive Design**: Fully responsive across all viewports (≥320px mobile, ≥768px tablet, ≥1280px desktop).
- **Distinctive UX**: Clean, intuitive interface that stands out. Simplicity must not mean generic.
- **Fluid Motion**: Prefer animations over instant displays. Transitions and motion should feel natural and enhance the experience — icon swaps (e.g., sun/moon icons crossfading on dark/light mode toggle), dropdowns, modals, and all state changes should animate smoothly rather than appear instantly.
- **Modern Aesthetic**: Coherent visual system — consistent typography, spacing, and color. Visual inconsistency is a defect.
- **Glassmorphism UI**: Semi-transparent surfaces with backdrop blur and subtle borders.
- **Animated Ambient Background**: Slow-moving, layered background elements (e.g., drifting gradient blobs) for visual depth.
- **Smooth Theme Transitions**: If the project includes theming (e.g., dark/light mode), transitions between themes must be smooth via CSS.
- **Blocking Theme Init**: If the project includes theming (e.g., dark/light mode), apply the saved/system theme via an inline script in `<head>` before CSS loads to prevent flash. Priority order: saved preference → system preference → dark mode as default.
- **Animated Element Entrances**: Elements animate in naturally as they appear.
- **No Rendering Snaps on Glass Elements**: Avoid visual snaps or flickers caused by compositing layer changes on glass elements.
- **Spring Easing**: Spring-curved timing for natural, lively motion feel.
- **Graceful Late Content**: Elements that depend on async data (API responses, JS-computed values) should be hidden by default and animate in once their content is ready — never snap into view. For content-heavy sections (e.g., card grids), use skeleton placeholders during loading and transition smoothly to real content. Surrounding elements should also adapt smoothly to layout changes — no abrupt jumps.
- **Visual Symbols**: Use visual symbols (SVG icons, emojis, etc.) where they add meaning or visual interest. For SVG, prefer inline over `<img src="...svg">` or external files.
- **Timer Resilience**: When using `setTimeout` or `setInterval`, handle browser throttling — background tabs, system sleep, screen lock, and mobile app switching. Use `visibilitychange` and `online` events to correct timer drift when the page regains focus.

Test Principals:

Section 1 - Testing Philosophy:
- Test-Driven Development (TDD) approach
- RED-GREEN-REFACTOR cycle
- Write tests FIRST before implementation
- Generate tests from specifications, not implementation

Section 2 - Coverage Requirements:
- Testing Pyramid distribution: ~70% unit, ~20% integration, ~10% E2E
- Unit tests: services, utilities, business logic
- Integration tests: API endpoints, database operations
- E2E tests: critical user workflows only
- Static analysis: [my type checker] strict + [my linter]
- Coverage targets: 80% line, 75% branch, 75% mutation score

Section 3 - Test Types & Organization:
- Unit tests: tests/unit/**/*.test.[ext] (mirror src/ structure)
- Integration tests: tests/integration/**/*.test.[ext] (group by feature)
- E2E tests: tests/e2e/**/*.spec.[ext] (group by user journey)
- One test file per source file (unit tests)

Section 4 - Naming Conventions:
- Test files: ComponentName.test.[ext] for unit/integration
- E2E files: user-journey-name.spec.[ext]
- Test suites: describe('ComponentName', ...)
- Test cases: it('should do X when Y', ...)

Section 5 - Test Anatomy:
- Primary pattern: Arrange-Act-Assert (AAA)
- Use beforeEach for test-specific setup (NOT beforeAll)
- Each test must be independent (can run alone)
- No shared global state

Section 6 - Mocking & Test Data:
- Mock: External services (email, payment, third-party APIs)
- Stub: Time-dependent functions (Date.now(), timers)
- Fake: In-memory database for unit tests
- Use test fixtures for complex data
- Extract helpers: createTestUser(), setupMockAPI()
- Do NOT mock: code you own, simple utilities

Section 7 - Quality Criteria (CRITICAL):
What makes a good test:
- Tests observable behavior (not implementation details)
- Has meaningful assertions (not tautological: expect(x).toBe(x))
- Tests one thing (single responsibility)
- Is fast (<1s for unit, <5s for integration)
- Is deterministic (same result every run)

Quality gates:
- Mutation score: 75% minimum (use Stryker/mutmut/Pitest)
- No always-true assertions (tautological tests)
- All expected values (oracles) validated by human
- Coverage: 80% line, 75% branch

Anti-patterns to avoid:
- Testing private methods/internal state
- Interdependent tests (test order matters)
- Brittle tests (break on refactoring)
- Flaky tests (intermittent failures)
- Tests without assertions
- Copy-pasted test logic (extract helpers)

Add mutation testing tool for my language.

<br>

---

<br>

## Step 6

Commit.

<br>

---

<br>

## Step 7

**Description:** MVP spec.

**Prompt:**
/speckit-specify

Build Innova — an internal web application for EPAM where every employee can submit an innovation idea and specially selected jury members evaluate its feasibility. If something is not clear, do not make any assumptions, just ask me.

Core Features:

Register, login, and logout
Role distinction between submitter and admin
Idea submission form with title, description, and category fields
Single file attachment on idea submission
Idea listing view
Status tracking for submitted ideas: submitted → under review → accepted/rejected
Admin can accept or reject an idea with comments

<br>

---

<br>

## Step 8

**Prompt:**
/speckit-clarify

<br>

---

<br>

## Step 9

Commit.

<br>

---

<br>

## Step 10

**Prompt:**
/speckit-plan

Run the implementation planning workflow for the Innova core features specification.

<br>

---

<br>

## Step 11

Commit.

<br>

---

<br>

## Step 12

**Prompt:**
/speckit-tasks

Run the task generation workflow for the Innova core features implementation plan.

<br>

---

<br>

## Step 13

Commit.

<br>

---

<br>

## Step 14

**Prompt:**
/speckit-implement

<br>

---

<br>

## Step 15

Commit.

<br>

---

<br>

## Step 16

**Description:** Sidebar navigation.

**Prompt:**
/speckit-specify

Add a new feature to the existing project: a pill switcher section on the left side of the home page with three different destinations. The first is the current home (existing idea list). The second is a personal profile view showing the user's name, email, and other account details, along with only the ideas submitted by that user. The third is a "Review" section visible only to admins, where the admin can view all ideas or filter them by status, and also see the count per status (e.g., how many ideas are in "Submitted" state).

<br>

---

<br>

## Step 17

Commit.

<br>

---

<br>

## Step 18

**Prompt:**
/speckit-clarify

Ran the clarification workflow for the navigation pill switcher views feature. Three questions were asked and answered: (1) The Review view is read-only — accept/reject actions are only available on the idea detail page. (2) Backend API endpoints serving Review view data must enforce admin-only authorization server-side; non-admin requests must be rejected. (3) On desktop viewports the pill switcher is displayed vertically on the left side; on mobile viewports it reflows to a horizontal strip at the top.

<br>

---

<br>

## Step 19

**Prompt:**
/speckit-plan

Run the implementation planning workflow for the navigation pill switcher views specification.

<br>

---

<br>

## Step 20

Commit.

<br>

---

<br>

## Step 21

**Prompt:**
/speckit-tasks

Run the task generation workflow for the navigation pill switcher views implementation plan.

<br>

---

<br>

## Step 22

**Prompt:**
/speckit-implement


<br>

---

<br>

## Step 23

Commit.

<br>

---

<br>

## Step 24

**Description:** Multi-media support and draft management.

**Prompt:**
/speckit-specify

Add a new feature to the existing project: better submit idea forms, including multi-media support (multiple file attachments per idea — images and documents only, no video or audio) and draft management (save as draft, resume editing, submit from draft, auto-save).

<br>

---

<br>

## Step 25

**Prompt:**
/speckit-plan

Run the implementation planning workflow for the enhanced idea submission form specification.

<br>

---

<br>

## Step 26

**Prompt:**
/speckit-tasks

Run the task generation workflow for the enhanced idea submission form implementation plan.

<br>

---

<br>

## Step 27

Commit.

<br>

---

<br>

## Step 28

**Prompt:**
/speckit-implement

<br>

---

<br>

## Step 29

Commit.

<br>

---

<br>

## Step 30

**Description:** Voting system.

**Prompt:**
/speckit-specify

Add a new feature to the existing project: Reddit-style idea voting. On the home page, each idea card will have upvote (▲) and downvote (▼) buttons. Users can cast, switch, or retract their vote; the net vote score (all users' combined votes) is displayed on the card and updates immediately upon interaction.

<br>

---

<br>

## Step 31

**Prompt:**
/speckit-clarify

Ran the clarification workflow for the idea voting feature. Three questions were asked and answered: (1) When an unauthenticated user clicks a vote button, an inline toast/modal is shown ("You must log in to vote" + login button) — no full-page redirect. (2) The idea list retains its existing order (submission date); sorting by vote score is out of scope. (3) Votes are fully anonymous for all roles including admins — only the net score is visible; no per-user vote breakdown is exposed.

<br>

---

<br>

## Step 32

**Prompt:**
/speckit-plan

Run the implementation planning workflow for the idea voting specification.

<br>

---

<br>

## Step 33

**Prompt:**
/speckit-tasks

Run the task generation workflow for the idea voting implementation plan.

<br>

---

<br>

## Step 34

Commit.

<br>

---

<br>

## Step 35

**Prompt:**
/speckit-implement

Executed the full idea-voting feature implementation: created the `004-idea-voting.sql` migration and updated `schema.sql`; extended `ideaService.js` with `castVote()`, `retractVote()`, and vote-aware `list()`/`getById()` SQL queries; added `POST /:id/vote` and `DELETE /:id/vote` routes; extended TypeScript types, `api.ts` client, `VoteWidget.tsx` component (optimistic updates, score abbreviation, active states), `VoteToast.tsx` (glassmorphism toast for unauthenticated users), `IdeaCard.tsx` (Reddit-style left-column layout), and `IdeaDetailPage.tsx`; all 19 backend unit tests pass; skipped frontend unit tests, integration tests, and mutation tests as requested.

<br>

---

<br>

## Step 36

**Description:** Anonymity feature.

**Prompt:**
/specify — New feature: anonymity (remove submitter names from idea cards and detail pages visible to everyone except admins). Created `specs/005-idea-anonymity/spec.md` with three user stories (regular users see no names, admins see names, submitters see a self-indicator on their own ideas), six functional requirements, five success criteria, and edge cases. Feature branch `005-idea-anonymity` created. Checklist: all items pass.

<br>

---

<br>

## Step 37

Commit.

<br>

---

<br>

## Step 38

**Prompt:**
/speckit-clarify

<br>

---

<br>

## Step 39

**Prompt:**
/speckit-plan for feature 005-idea-anonymity. Generated research.md (6 decisions: server-side enforcement, isOwn server-computed, mapRow callerId param, listBySubmitter always-true isOwn, no DB migration, "You" badge inline). Generated data-model.md (no schema changes; mapRow signature + Idea.isOwn field). Generated contracts/api.md (GET /api/ideas and GET /api/ideas/:id response shape). Generated quickstart.md. Filled plan.md. Updated CLAUDE.md agent context.

<br>

---

<br>

## Step 40

**Prompt:**
/speckit-tasks for feature 005-idea-anonymity. Generated specs/005-idea-anonymity/tasks.md with 15 tasks organized across 6 phases: Phase 2 (Foundational — 7 tasks covering isOwn/submitterName unit tests, Idea.isOwn type extension, and mapRow/list/getById/listBySubmitter updates), Phase 3 (US1 verification — names hidden for non-admin, no new code), Phase 4 (US2 verification — names visible for admin, no new code), Phase 5 (US3 — 4 tasks: IdeaCard/IdeaDetailPage/ProfileView "You" badge with failing test first), Phase 6 (Polish — styling audit and unauthenticated-request verification).

<br>

---

<br>

## Step 41

Commit.

<br>

---

<br>

## Step 42

**Prompt:**
/speckit-implement for feature 005-idea-anonymity. Implemented all tasks: T001 (6 new unit tests for isOwn field in ideaService.test.js — list, getById, listBySubmitter), T003 (isOwn: boolean added to Idea interface in frontend/src/types/index.ts), T004 (mapRow() extended with callerId parameter and isOwn computation using Number(callerId) === row.submitter_id), T005 (list() updated to pass callerId to mapRow), T006 (getById() updated to pass callerId to mapRow), T007 (listBySubmitter() updated to include submitter_id in SELECT and pass submitterId as callerId to mapRow). All 25 backend unit tests pass.

<br>

---

<br>




