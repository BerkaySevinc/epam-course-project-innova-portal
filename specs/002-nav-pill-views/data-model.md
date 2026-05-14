# Data Model: Navigation Pill Switcher Views

**Branch**: `002-nav-pill-views` | **Date**: 2026-05-15

## Existing Entities (unchanged)

The following entities are defined in the core feature and are reused without modification:

| Entity | Table | Key Fields |
|--------|-------|------------|
| User | `users` | `id`, `name`, `email`, `role` (`employee` \| `admin`) |
| Idea | `ideas` | `id`, `title`, `description`, `category`, `status`, `submitter_id`, `submitted_at` |
| Evaluation | `evaluations` | `idea_id`, `evaluator_id`, `comment`, `evaluated_at` |

No schema changes are required for this feature.

---

## New Query Patterns

### listBySubmitter(submitterId)

Returns all ideas whose `submitter_id` matches the given user ID.

```sql
SELECT id, title, category, status, submitted_at
FROM ideas
WHERE submitter_id = ?
ORDER BY submitted_at DESC
```

**Output shape**: `Idea[]` (same as existing `list()` — no `submitterName` included since the caller is always the submitter).

---

### getStats()

Returns per-status counts across all ideas. Admin-only.

```sql
SELECT status, COUNT(*) AS count
FROM ideas
GROUP BY status
```

**Output shape**:
```json
{
  "stats": {
    "Submitted": 4,
    "Under Review": 2,
    "Accepted": 1,
    "Rejected": 0
  }
}
```

All four canonical statuses are always present in the response, even if their count is 0 (zero-filled on the service layer).

---

## New Frontend Types

### `IdeaStats`

```typescript
export interface IdeaStats {
  Submitted: number;
  'Under Review': number;
  Accepted: number;
  Rejected: number;
}
```

Added to `frontend/src/types/index.ts`.

---

## View State

Active view is ephemeral UI state held in `IdeasPage`. No persistence or URL encoding.

```typescript
type ActiveView = 'home' | 'profile' | 'review';
```

| Value | Who can activate | Backend calls on first open |
|-------|------------------|-----------------------------|
| `home` | All authenticated users | `GET /api/ideas` (already fetched) |
| `profile` | All authenticated users | `GET /api/ideas/mine` |
| `review` | Admin users only | `GET /api/ideas` + `GET /api/ideas/stats` |
