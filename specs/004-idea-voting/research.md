# Research: Idea Voting

**Branch**: `004-idea-voting` | **Date**: 2026-05-15

---

## Decision 1: Vote Storage — Dedicated `idea_votes` Table

**Decision**: Add an `idea_votes` table with columns `(id, user_id, idea_id, direction CHECK IN ('up','down'), created_at)` and a `UNIQUE(user_id, idea_id)` constraint. The net score is computed at query time via `SUM(CASE WHEN direction='up' THEN 1 ELSE -1 END)`.

**Rationale**: A relational one-to-many table is the correct model for "one vote per user per idea". The unique constraint enforces the business rule at the database level, making it impossible to double-vote even under race conditions. Aggregation via SQL SUM avoids storing a denormalized counter that can drift from reality.

**Alternatives considered**:
- **Denormalized `vote_count INTEGER` column on `ideas`**: Rejected — counter can desync from actual rows under concurrent writes; requires manual increment/decrement logic.
- **JSON column `votes TEXT` on `ideas`**: Rejected — violates first normal form; makes per-user lookup and aggregate queries unnecessarily complex.

---

## Decision 2: Vote API Design — Upsert POST + DELETE

**Decision**: Two endpoints:
- `POST /api/ideas/:id/vote` — body `{ direction: 'up' | 'down' }`. Uses SQLite `INSERT OR REPLACE` (upsert) semantics so the same endpoint handles both "cast new vote" and "switch vote direction" without separate logic.
- `DELETE /api/ideas/:id/vote` — removes the calling user's vote row (retract).

**Rationale**: A single upsert POST covers both the "new vote" and "switch vote" cases; the client does not need to track whether a prior vote exists before choosing which HTTP verb to use. A separate DELETE for retraction is semantically clean and idiomatic REST. No PATCH is needed because a vote has only one mutable field (direction), and upsert is simpler.

**Alternatives considered**:
- **Three separate endpoints (POST new, PATCH switch, DELETE retract)**: Rejected — adds routing complexity with no benefit; the client would need to know whether a vote already exists before deciding which verb to use.
- **Single endpoint with `direction: null` for retraction**: Rejected — mixing upsert and delete semantics in one endpoint conflates two distinct operations; DELETE is cleaner and more idiomatic.

---

## Decision 3: Aggregating Vote Score in SQL — JOIN Approach

**Decision**: Extend the existing `list()` and `getById()` SQL queries with a `LEFT JOIN` to `idea_votes`, and two derived columns: `vote_score` (aggregate SUM) and `user_vote` (the calling user's direction via a conditional expression). Both fields are computed in a single query pass — no N+1 queries.

**Rationale**: better-sqlite3 is synchronous, so there is no async overhead to worry about. A single JOIN query is efficient and keeps the service layer simple. `user_vote` must be conditional on the calling user's ID — if the user is unauthenticated (`userId = null`), the `user_vote` column is always NULL.

**Alternatives considered**:
- **Separate `getVoteScore(ideaId)` and `getUserVote(userId, ideaId)` calls**: Rejected — causes N+1 query pattern for list endpoints; worse performance and more code.
- **Materialised view / trigger-maintained counter**: Rejected — SQLite triggers add complexity and are harder to test; overkill at this scale.

---

## Decision 4: Optimistic UI Update Strategy

**Decision**: On vote button click, the frontend immediately updates local component state (score and userVote) before the API call resolves. If the API call fails, the state is rolled back to its pre-click values and an error toast is shown.

**Rationale**: Immediate feedback (< 50ms perceived) is critical for voting UI — any visible delay makes the UI feel broken. Rollback on failure ensures data consistency. This pattern is standard in React and requires no additional libraries.

**Alternatives considered**:
- **Pessimistic update (wait for API before updating UI)**: Rejected — creates perceptible lag on every vote action; degraded UX.
- **Refetch entire idea list after vote**: Rejected — causes visible re-render flash of all cards; breaks the "instant feedback" requirement (SC-001).

---

## Decision 5: Unauthenticated User Vote Attempt — Inline Toast

**Decision**: Voting buttons are always rendered (not hidden for unauthenticated users). When an unauthenticated user clicks a vote button, an inline toast notification animates in with the message "You must be logged in to vote" and a "Log in" link. No redirect occurs. The toast auto-dismisses after 4 seconds.

**Rationale**: Clarification Q1 confirmed this approach. Keeping buttons visible preserves social proof (users can see the voting UI exists) and avoids layout shift on login. A toast is less disruptive than a modal and consistent with the existing glassmorphism design language.

**Alternatives considered**:
- **Redirect to `/login`**: Rejected (clarification Q1).
- **Disable/gray-out buttons for unauthenticated users**: Rejected — hides functionality without explanation; requires auth state to be known before render (may cause flash of disabled state).

---

## Decision 6: Vote Anonymity — Never Expose `user_id` in Responses

**Decision**: The `user_vote` field in API responses contains only the current requesting user's own vote direction (or `null`). No endpoint returns which user cast which vote. The `idea_votes` table is never joined in a way that reveals other users' votes.

**Rationale**: Clarification Q3 confirmed full vote anonymity. This is also a security best practice — exposing voting patterns per user would be a privacy violation.

---

## Decision 7: Idempotency and Race Condition Prevention

**Decision**: Use SQLite's `INSERT OR REPLACE INTO idea_votes` for the upsert. The `UNIQUE(user_id, idea_id)` constraint guarantees that rapid double-clicks result in only one vote row. The `DELETE` for retraction is likewise safe to call multiple times (no-op if row already absent).

**Rationale**: better-sqlite3 runs synchronously in a single-threaded Node.js event loop, so true concurrent writes from the same user are impossible within a single server instance. The unique constraint is a belt-and-suspenders safety net for any edge case (e.g., two browser tabs).
