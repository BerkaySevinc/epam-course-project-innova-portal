<!--
Sync Impact Report
==================
Version change: (none) → 1.0.0
Modified principles: N/A (initial ratification)
Added sections:
  - Core Principles I–V
  - Testing Standards
  - Quality Gates & Tooling
  - Governance
Removed sections: N/A
Templates requiring updates:
  - .specify/templates/plan-template.md ✅ — Constitution Check gate present; aligns with V principles
  - .specify/templates/spec-template.md ✅ — User story acceptance scenarios align with test-first principle
  - .specify/templates/tasks-template.md ✅ — Test-before-implement task ordering aligns with Principle V
  - .specify/templates/commands/ ⚠ pending — no command files found; skipped
Follow-up TODOs: None — all placeholders resolved
-->

# Innova Constitution

## Core Principles

### I. Fixed Technology Stack

The Innova project MUST use the following technology choices. No substitutions are permitted
without a formal constitution amendment.

- **Frontend**: React + Vite (TypeScript preferred)
- **Styling**: Tailwind CSS — utility-first; no CSS-in-JS libraries
- **Backend**: Node.js + Express
- **Database**: SQLite via `better-sqlite3` (synchronous driver)
- **Authentication**: JWT for session tokens; `bcrypt` for password hashing
- **File Uploads**: `multer` for multipart/form-data handling (local storage)

**Rationale**: A standardized stack eliminates decision fatigue and ensures all contributors
work within a known, maintainable environment. Deviating from these choices requires a MAJOR
version amendment to this constitution.

### II. Minimal Footprint

Every dependency added to the project MUST be justified. The burden of proof lies with the
author proposing the addition, not with reviewers opposing it.

- Prefer native browser APIs over third-party libraries (`fetch` over `axios`, native CSS
  over animation libraries, `IntersectionObserver` over scroll libraries).
- Prefer CSS transitions and keyframes over JavaScript animation frameworks.
- A dependency is justified only if it: (a) addresses a hard platform limitation, (b) provides
  measurable development velocity with low maintenance cost, or (c) is already required by a
  mandatory stack technology listed in Principle I.
- If a dependency can be replaced by ≤30 lines of owned code, it MUST be replaced.

**Rationale**: A lean dependency tree reduces attack surface, bundle size, and long-term
maintenance burden.

### III. Visual Design System (NON-NEGOTIABLE)

All UI surfaces MUST conform to the Innova glassmorphism design language. Visual inconsistency
is treated as a defect, not a preference.

- **Glassmorphism**: All card and panel surfaces MUST use semi-transparent backgrounds,
  `backdrop-filter: blur(...)`, and subtle border treatments.
- **Animated Ambient Background**: Every page MUST include a layered, slow-moving ambient
  background (e.g., drifting gradient blobs) rendered via CSS or minimal canvas.
  Background animation MUST NOT rely on external animation libraries.
- **Spring Easing**: All transitions and animations MUST use spring-curved timing functions
  (e.g., `cubic-bezier(0.34, 1.56, 0.64, 1)`) to produce natural, lively motion.
- **No Rendering Snaps on Glass Elements**: Glass surfaces MUST be promoted to their own
  compositing layer (`will-change: transform`) at mount time to prevent layout-triggered
  repaints that cause visible flickers.
- **Animated Element Entrances**: Every element entering the viewport MUST animate in
  (fade, slide, or scale). Instant pop-in is not permitted.
- **Visual Symbols**: Inline SVG icons or emoji MUST be used where they add meaning or
  visual interest. External `<img src="...svg">` references are not permitted for icons.
- **Modern Aesthetic**: Typography, spacing, and color MUST form a coherent visual system.
  Ad-hoc sizing or color values outside the defined Tailwind config are not permitted.
- **Distinctive UX**: Simplicity MUST NOT produce generic UI. Every view MUST have a
  deliberate design rationale — default browser styles are not acceptable baselines.

**Rationale**: A distinctive, polished interface directly supports the innovation-culture goal
of the portal. Generic or inconsistent UI undermines user trust and adoption.

### IV. Responsive & Adaptive UX

The portal MUST function correctly and look intentional at every supported viewport.

- **Responsive Breakpoints**: Layouts MUST be fully usable at ≥320px (mobile), ≥768px
  (tablet), and ≥1280px (desktop). Content MUST NOT overflow or clip at these breakpoints.
- **Fluid Motion**: Visible state changes (modals, dropdowns, toasts, icon swaps) MUST
  animate smoothly. Instant `display: none → block` transitions are not permitted.
- **Smooth Theme Transitions**: If light/dark theming is implemented, transitions between
  themes MUST occur via a CSS class toggle and a global `transition` rule — never via
  abrupt repaints.
- **Blocking Theme Init**: The active theme MUST be applied via an inline `<script>` in
  `<head>` before any CSS loads to prevent flash-of-incorrect-theme. Priority order:
  saved preference → system `prefers-color-scheme` → dark as default.
- **Graceful Late Content**: Elements dependent on async data MUST be hidden by default
  and animate in once data is available. Skeleton placeholders MUST be used for
  content-heavy regions (e.g., idea card grids) during loading. Layout shifts when
  content loads MUST be prevented or smoothly absorbed.
- **Timer Resilience**: Any countdown or polling timer MUST account for browser throttling
  in background tabs, system sleep, and mobile app-switching. MUST use `visibilitychange`
  and `online` events to correct timer drift on page focus restoration.

**Rationale**: EPAM employees access the portal across a wide range of devices. Poor
responsiveness or jarring transitions erode trust in the innovation initiative itself.

### V. Test-First Development (NON-NEGOTIABLE)

Tests MUST be written before implementation code. This principle cannot be waived by time
pressure or scope concerns.

- **RED-GREEN-REFACTOR**: Every feature increment MUST follow the cycle: write a failing
  test (RED) → write the minimum code to pass it (GREEN) → clean up without breaking
  tests (REFACTOR).
- **Tests from Specifications**: Tests MUST be derived from acceptance scenarios in
  `spec.md`, not from inspecting implementation code after the fact.
- **No Implementation Without a Failing Test**: Submitting implementation code without
  a corresponding, previously failing test is a constitution violation.

**Rationale**: TDD is the primary quality gate for Innova. A portal used for evaluating
ideas must itself exemplify engineering rigor.

## Testing Standards

### Test Organization

| Type | Location | Proportion |
|------|----------|------------|
| Unit | `tests/unit/**/*.test.[ext]` | ~70% |
| Integration | `tests/integration/**/*.test.[ext]` | ~20% |
| E2E | `tests/e2e/**/*.spec.[ext]` | ~10% |

One test file per source file for unit tests. Test files MUST mirror the `src/` directory
structure.

### Naming Conventions

- Unit/integration files: `ComponentName.test.[ext]`
- E2E files: `user-journey-name.spec.[ext]`
- Test suites: `describe('ComponentName', ...)`
- Test cases: `it('should [behavior] when [condition]', ...)`

### Test Anatomy

- **Pattern**: Arrange-Act-Assert (AAA) is mandatory for all tests.
- **Setup**: Use `beforeEach` for test-specific setup. `beforeAll` is permitted only for
  stateless shared resources (e.g., a read-only DB fixture).
- **Independence**: Each test MUST be runnable in isolation. Tests MUST NOT depend on
  execution order or shared mutable state.

### Mocking Rules

| Category | Rule |
|----------|------|
| External services (email, third-party APIs) | MUST mock |
| Time-dependent functions (`Date.now()`, timers) | MUST stub |
| In-memory database (unit tests only) | MUST use fake |
| Code you own | MUST NOT mock |
| Simple utilities | MUST NOT mock |

Use test fixtures for complex data. Extract helpers (`createTestUser()`, `setupMockAPI()`)
instead of duplicating setup logic across test files.

### Coverage Targets

- Line coverage: **≥80%**
- Branch coverage: **≥75%**
- Mutation score: **≥75%** (enforced via Stryker)

### Anti-Patterns (Forbidden)

- Testing private methods or internal implementation state
- Interdependent tests (test execution order affects results)
- Tests without assertions
- Tautological assertions (`expect(x).toBe(x)`)
- Copy-pasted test logic — extract shared helpers instead
- Flaky tests — a flaky test MUST be fixed or deleted immediately; it cannot be skipped

## Quality Gates & Tooling

### Static Analysis

- TypeScript strict mode MUST be enabled on the frontend (`"strict": true` in `tsconfig`).
- ESLint MUST be configured and pass with zero errors on every commit.
- Prettier formatting MUST be enforced via a pre-commit hook or CI check.

### Mutation Testing

- **Tool**: Stryker Mutator (`@stryker-mutator/core` with the appropriate framework runner)
- Mutation testing MUST be run as part of CI on pull requests targeting `main`.
- A mutation score below 75% MUST block merge.

### Performance Targets

- API responses for list endpoints MUST complete within 200ms under typical load.
- Frontend first meaningful paint MUST occur within 2 seconds on a standard connection.

### Security Requirements

- Passwords MUST be hashed with `bcrypt` (minimum 10 salt rounds).
- JWT tokens MUST include an expiration claim (`exp`) and MUST be validated on every
  protected route.
- File uploads via `multer` MUST validate MIME type and enforce a maximum file size limit.
- All database queries MUST use parameterized statements. String-interpolated SQL is
  forbidden.

## Governance

This constitution supersedes all other informal practices, README conventions, and verbal
agreements on the Innova project.

**Amendment Procedure**:
1. Propose the change in a pull request with a clear description of motivation and impact.
2. Increment `CONSTITUTION_VERSION` per semantic versioning rules:
   - **MAJOR**: Removing or redefining a principle in a backward-incompatible way.
   - **MINOR**: Adding a new principle or materially expanding guidance.
   - **PATCH**: Clarifications, wording fixes, or non-semantic refinements.
3. Update `LAST_AMENDED_DATE` to the date the amendment is ratified.
4. Update all dependent templates (plan, spec, tasks) if the amendment affects their structure.

**Compliance Review**: Every pull request MUST verify compliance with the Core Principles
before merge. The "Constitution Check" gate in `plan.md` is the formal verification checkpoint.

**Runtime Guidance**: Use the Spec Kit workflow (`/speckit-specify` → `/speckit-plan` →
`/speckit-tasks` → `/speckit-implement`) for all feature work. This constitution is a
required input to every planning phase.

**Version**: 1.0.0 | **Ratified**: 2026-05-15 | **Last Amended**: 2026-05-15
