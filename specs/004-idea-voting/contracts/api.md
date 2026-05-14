# API Contracts: Idea Voting

**Branch**: `004-idea-voting` | **Date**: 2026-05-15

Base URL: `http://localhost:3001/api`

All endpoints that modify vote state require a valid JWT in the `Authorization: Bearer <token>` header.

---

## Modified Endpoints

### GET /api/ideas

Returns the idea list, now including vote fields for every idea.

**Authentication**: Required (JWT). Unauthenticated requests are rejected with `401`.

**Response** `200 OK`

```json
{
  "ideas": [
    {
      "id": 1,
      "title": "Automate onboarding",
      "category": "Process",
      "status": "Submitted",
      "submittedAt": "2026-05-15T10:00:00.000Z",
      "voteScore": 3,
      "userVote": "up"
    }
  ]
}
```

| Field | Type | Notes |
|-------|------|-------|
| `voteScore` | `number` | Net score (upvotes − downvotes). `0` when no votes. |
| `userVote` | `"up" \| "down" \| null` | The requesting user's current vote. `null` if not voted. |

---

### GET /api/ideas/:id

Returns idea detail, now including vote fields.

**Response** `200 OK` — same shape as list item, plus all existing detail fields (`description`, `attachments`, etc.). `voteScore` and `userVote` included.

---

## New Endpoints

### POST /api/ideas/:id/vote

Cast a new vote or switch an existing vote on an idea. Uses upsert semantics — safe to call whether or not a prior vote exists.

**Authentication**: Required. Returns `401` if not authenticated.

**Path Parameters**

| Param | Type | Description |
|-------|------|-------------|
| `id` | `integer` | ID of the idea to vote on |

**Request Body** (`application/json`)

```json
{ "direction": "up" }
```

| Field | Type | Required | Values |
|-------|------|----------|--------|
| `direction` | `string` | Yes | `"up"` or `"down"` |

**Success Response** `200 OK`

```json
{
  "voteScore": 4,
  "userVote": "up"
}
```

Returns the updated net score and the caller's new vote direction. Only the calling user's vote is returned — no other user's vote is exposed.

**Error Responses**

| Status | Condition | Body |
|--------|-----------|------|
| `400` | Missing or invalid `direction` field | `{ "error": "direction must be 'up' or 'down'" }` |
| `401` | Missing or expired JWT | `{ "error": "Unauthorized" }` |
| `404` | Idea does not exist | `{ "error": "Idea not found" }` |

---

### DELETE /api/ideas/:id/vote

Retract the calling user's vote on an idea. No-op if the user has no active vote.

**Authentication**: Required. Returns `401` if not authenticated.

**Path Parameters**

| Param | Type | Description |
|-------|------|-------------|
| `id` | `integer` | ID of the idea to retract vote from |

**Success Response** `200 OK`

```json
{
  "voteScore": 3,
  "userVote": null
}
```

Returns the updated net score and `null` for `userVote`.

**Error Responses**

| Status | Condition | Body |
|--------|-----------|------|
| `401` | Missing or expired JWT | `{ "error": "Unauthorized" }` |
| `404` | Idea does not exist | `{ "error": "Idea not found" }` |

---

## Anonymity Contract

No endpoint in this feature exposes per-user vote data to any caller. The `userVote` field in responses **always** refers to the requesting user's own vote only. The `idea_votes` table's `user_id` column is never included in any response payload.
