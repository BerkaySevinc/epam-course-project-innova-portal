# Research: Idea Anonymity

**Feature**: 005-idea-anonymity
**Date**: 2026-05-15

---

## Decision 1: Where to enforce anonymity — server or client?

**Decision**: Server-side enforcement (FR-006). The `submitterName` field is omitted from API responses for non-admin callers. It is never sent to the client at all.

**Rationale**: Client-side filtering ("hide the name after receiving it") is insecure — any user could inspect the API response and retrieve the name. Server-side omission is the only correct approach for a privacy guarantee.

**Alternatives considered**:
- Client-side filter: rejected (security anti-pattern — name travels over the wire)
- Separate admin-only endpoint: unnecessary complexity; the existing `callerRole` parameter in `ideaService` already models this

---

## Decision 2: `isOwn` flag — server-computed vs. client-computed

**Decision**: Backend computes `isOwn: boolean` per idea and includes it in every API response (clarification Q3 answer: Option A).

**Rationale**: The backend already has `req.user.sub` (caller's user ID from JWT) and the idea's `user_id`. Computing `isOwn = (caller_id === idea.user_id)` server-side keeps the frontend stateless: it never needs to compare IDs locally, so even if the stored user object in localStorage is stale, the flag remains accurate.

**Alternatives considered**:
- `submitterId` in response + frontend comparison: exposes an opaque integer ID to all users; any user could collect idea→submitter mappings across requests, which weakens anonymity at the data layer
- Frontend localStorage comparison: fragile; stale user object after re-login or role change could produce wrong results

---

## Decision 3: `mapRow()` signature extension

**Decision**: Add `callerId` (integer or null) as a new parameter to `mapRow(row, callerRole, callerId, attachmentRows)`. Compute `isOwn = callerId != null && row.user_id === callerId`.

**Rationale**: `mapRow` is the single mapping point for all idea responses. Adding the parameter here ensures consistent behavior across `list()`, `getById()`, and `listBySubmitter()` without duplicating logic.

**Impact**: `list()`, `getById()`, and `listBySubmitter()` already accept `callerId` (or can be updated to do so). No new SQL queries required; `user_id` is already present on the idea row.

---

## Decision 4: `listBySubmitter()` — isOwn always true

**Decision**: `listBySubmitter(submitterId)` returns ideas for a specific user. When called from the Profile page, all returned ideas belong to the caller → `isOwn` is always `true`. Pass `callerId = submitterId` to `mapRow()`.

**Rationale**: Consistent with the general rule; no special-casing needed on the frontend.

---

## Decision 5: No database schema changes

**Decision**: Zero migrations required.

**Rationale**: `user_id` (the submitter's ID) is already stored on every idea row. Anonymity is purely a response-shaping concern — the data model is unchanged.

---

## Decision 6: Self-indicator UI — "You" badge

**Decision**: A small inline `"You"` label rendered in the author/meta area of idea cards and the detail page. Styled with the accent glassmorphism token (`var(--accent-bg)`, `var(--accent-border)`). No new component needed — inline conditional rendering inside existing components.

**Rationale**: Minimal footprint (Principle II). A badge can be added with ~5 lines of JSX and a Tailwind class; no new abstraction warranted for a single-use label.
