# Research: Navigation Pill Switcher Views

**Branch**: `002-nav-pill-views` | **Date**: 2026-05-15

## Decision 1: API Design for User-Specific Idea Listing

**Decision**: Add a dedicated `GET /api/ideas/mine` endpoint that returns only the ideas submitted by the authenticated user.

**Rationale**: Clean REST semantics; no changes to the existing `GET /api/ideas` contract which is already used by the Home view. Keeps role-based filtering logic separate.

**Alternatives Considered**:
- `GET /api/ideas?submitter=me` — rejected; mutates existing endpoint semantics and complicates the existing `list()` service function.
- Client-side filter of `GET /api/ideas` response — rejected; non-admin users receive ideas without `submitterName`, making cross-user filtering impossible on the client. Also leaks all ideas to the client unnecessarily.

---

## Decision 2: API Design for Admin Status Counts

**Decision**: Add a dedicated `GET /api/ideas/stats` endpoint (admin-only, enforced by `requireAdmin` middleware) that returns per-status counts using a SQL `GROUP BY` query.

**Rationale**: Efficient — counts are computed in a single SQL query rather than loading all rows. Enforces server-side authorization per FR-014. Keeps count logic on the backend and decoupled from the list result.

**Alternatives Considered**:
- Derive counts from the `GET /api/ideas` list on the client — rejected; future pagination would break this, and it unnecessarily transfers full idea objects just for counting.
- Embed counts in the `GET /api/ideas` response — rejected; changes the shape of an existing, tested endpoint contract.

---

## Decision 3: View State Management

**Decision**: Use a React `useState` hook in `IdeasPage` to track the active view (`'home' | 'profile' | 'review'`). No URL changes per view.

**Rationale**: The spec assumption explicitly allows this approach and it minimizes routing complexity. The active view is ephemeral UI state, not a shareable deep-link URL.

**Alternatives Considered**:
- URL query param `/?view=profile` — acceptable but adds router coupling without a spec requirement; deferred.
- Separate routes `/ | /profile | /review` — over-engineered for this feature; would require layout duplication.

---

## Decision 4: Pill Switcher Layout Strategy

**Decision**: Pure Tailwind CSS responsive classes. Desktop (≥768px): vertical flex column on the left (`flex-col`). Mobile (<768px): horizontal flex row at the top (`flex-row overflow-x-auto`).

**Rationale**: Zero new dependencies (Principle II). Tailwind's responsive prefix system (`md:flex-col`) handles the breakpoint cleanly. Glassmorphism styling (backdrop-blur, semi-transparent background) applied via inline styles consistent with NavBar pattern.

**Alternatives Considered**:
- A layout library for the sidebar — rejected; violates Principle II (≤30 lines of owned code covers this entirely).
- CSS Grid for layout — acceptable but Flexbox is already established in the codebase; consistency preferred.

---

## Decision 5: Frontend Admin Role Check

**Decision**: Read `currentUser.role === 'admin'` from the existing `useAuth()` hook to conditionally render the "Review" pill. No additional API call required.

**Rationale**: The `User` type already includes a `role` field populated from the JWT payload on login. This is already used elsewhere (e.g., `EvaluationPanel`). Backend enforcement (FR-014) via `requireAdmin` middleware provides the true security gate.

**Alternatives Considered**:
- Fetch `/api/me` on every render to verify role — unnecessary round-trip; JWT is validated on every protected backend request anyway.
