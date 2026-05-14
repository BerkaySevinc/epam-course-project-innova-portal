# Data Model: Idea Voting

**Branch**: `004-idea-voting` | **Date**: 2026-05-15

---

## New Table: `idea_votes`

Stores each user's vote on a given idea. Each user–idea pair has at most one row at any time.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Surrogate key |
| `user_id` | `INTEGER` | `NOT NULL REFERENCES users(id) ON DELETE CASCADE` | The voter |
| `idea_id` | `INTEGER` | `NOT NULL REFERENCES ideas(id) ON DELETE CASCADE` | The idea being voted on |
| `direction` | `TEXT` | `NOT NULL CHECK (direction IN ('up', 'down'))` | Vote direction |
| `created_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | When the vote was cast or last changed |

**Unique constraint**: `UNIQUE(user_id, idea_id)` — enforces one active vote per user per idea at the database level.

**Cascade rules**: Both foreign keys use `ON DELETE CASCADE`. Deleting a user removes all their votes. Deleting an idea removes all votes for that idea.

### SQL DDL

```sql
CREATE TABLE IF NOT EXISTS idea_votes (
  id         INTEGER  PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  idea_id    INTEGER  NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  direction  TEXT     NOT NULL CHECK (direction IN ('up', 'down')),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, idea_id)
);
```

---

## Extended Query Shape: `Idea` (list & detail)

The existing `list()` and `getById()` service functions are extended to compute two additional derived columns:

| Field | Source | Description |
|-------|--------|-------------|
| `vote_score` | `SUM(CASE WHEN v.direction='up' THEN 1 ELSE -1 END)` | Net score; defaults to `0` when no votes exist |
| `user_vote` | `MAX(CASE WHEN v.user_id=? THEN v.direction END)` | The requesting user's current vote (`'up'`, `'down'`, or `null`) |

`user_vote` is always `null` for unauthenticated requests (caller passes `userId = null`).

### Extended SQL Pattern (list)

```sql
SELECT
  i.*,
  u.name AS submitter_name,
  COALESCE(SUM(CASE WHEN v.direction = 'up' THEN 1 WHEN v.direction = 'down' THEN -1 ELSE 0 END), 0) AS vote_score,
  MAX(CASE WHEN v.user_id = ? THEN v.direction ELSE NULL END) AS user_vote
FROM ideas i
LEFT JOIN users u ON u.id = i.submitter_id
LEFT JOIN idea_votes v ON v.idea_id = i.id
WHERE i.status != 'Draft'
GROUP BY i.id
ORDER BY i.submitted_at DESC
```

The `?` placeholder is bound to the requesting user's ID (or a value that will never match, such as `-1`, for unauthenticated callers).

---

## Updated TypeScript Types

### `Idea` (frontend/src/types/index.ts — extended)

```typescript
export interface Idea {
  id: number;
  title: string;
  category: 'Technology' | 'Process' | 'People' | 'Customer Experience' | 'Other';
  status: 'Draft' | 'Submitted' | 'Under Review' | 'Accepted' | 'Rejected';
  submittedAt: string | null;
  submitterName?: string;
  voteScore: number;          // net score; 0 when no votes
  userVote: 'up' | 'down' | null; // current user's vote; null if not voted or unauthenticated
}
```

`IdeaDetail extends Idea` — inherits both new fields automatically.

---

## State Transitions: Vote Lifecycle

```
[no vote]
    │
    ├─ POST { direction: 'up' }   → [upvoted]
    └─ POST { direction: 'down' } → [downvoted]

[upvoted]
    │
    ├─ DELETE               → [no vote]
    └─ POST { direction: 'down' } → [downvoted]  (INSERT OR REPLACE)

[downvoted]
    │
    ├─ DELETE               → [no vote]
    └─ POST { direction: 'up' }   → [upvoted]    (INSERT OR REPLACE)
```

Client-side optimistic update mirrors this state machine before the API response arrives.

---

## Anonymity Guarantee

The `user_vote` field in any API response contains **only the requesting user's own vote**. No endpoint exposes the full `idea_votes` table or any other user's vote direction. The `user_id` column is never included in response payloads.
