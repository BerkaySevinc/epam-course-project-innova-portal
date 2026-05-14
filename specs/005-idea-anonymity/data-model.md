# Data Model: Idea Anonymity

**Feature**: 005-idea-anonymity
**Date**: 2026-05-15

---

## Schema Changes

**None.** No new tables, no new columns, no migrations required.

The `user_id` column (submitter's ID) already exists on the `ideas` table. Anonymity is a response-shaping concern handled entirely in `ideaService.js`.

---

## Response Shape Changes

### `Idea` object (list endpoint, card data)

| Field | Type | Visibility | Notes |
|-------|------|------------|-------|
| `id` | `number` | All | Unchanged |
| `title` | `string` | All | Unchanged |
| `category` | `string` | All | Unchanged |
| `status` | `string` | All | Unchanged |
| `submittedAt` | `string \| null` | All | Unchanged |
| `voteScore` | `number` | All | Unchanged |
| `userVote` | `'up' \| 'down' \| null` | All | Unchanged |
| `submitterName` | `string` | **Admin only** | Omitted from response for non-admin callers (existing behaviour, no change) |
| `isOwn` | `boolean` | **All authenticated** | **NEW** — `true` when caller is the submitter; `false` otherwise; `false` for unauthenticated |

### `IdeaDetail` object (detail endpoint)

Inherits all fields above plus the existing detail-only fields (`description`, `adminComment`, `evaluatedAt`, `attachments`). `isOwn` is included here as well.

---

## Service Layer Changes

### `mapRow(row, callerRole, callerId, attachmentRows)`

- **New parameter**: `callerId` (integer | null) — the authenticated user's ID from `req.user.sub`, or `null` for unauthenticated requests.
- **New computed field**: `isOwn = callerId != null && row.user_id === callerId`

### `list(callerRole, callerId)`

- Already accepts `callerId` for vote queries — pass it through to `mapRow()`.

### `getById(id, callerRole, callerId)`

- Already accepts `callerId` — pass it through to `mapRow()`.

### `listBySubmitter(submitterId)`

- Pass `callerId = submitterId` to `mapRow()` so that `isOwn` is always `true` for Profile page results.

---

## Frontend Type Changes

### `Idea` interface (`frontend/src/types/index.ts`)

Add:
```ts
isOwn: boolean;
```

`IdeaDetail extends Idea` — inherits automatically.
