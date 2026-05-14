# API Contracts: Idea Anonymity

**Feature**: 005-idea-anonymity
**Date**: 2026-05-15

---

## Changed Endpoints

### `GET /api/ideas`

**Auth**: Required (JWT)

**Response** `200 OK`:
```json
{
  "ideas": [
    {
      "id": 1,
      "title": "Better onboarding",
      "category": "People",
      "status": "Submitted",
      "submittedAt": "2026-05-15T10:00:00.000Z",
      "voteScore": 3,
      "userVote": "up",
      "isOwn": false,
      "submitterName": "Alice"    // ← ADMIN ONLY; omitted for regular users
    }
  ]
}
```

**Anonymity rules**:
- `submitterName`: included only when `req.user.role === 'admin'`. Absent from response otherwise.
- `isOwn`: always present. `true` when `req.user.sub === idea.user_id`; `false` otherwise.

---

### `GET /api/ideas/:id`

**Auth**: Required (JWT)

**Response** `200 OK`:
```json
{
  "idea": {
    "id": 1,
    "title": "Better onboarding",
    "category": "People",
    "status": "Submitted",
    "submittedAt": "2026-05-15T10:00:00.000Z",
    "description": "...",
    "voteScore": 3,
    "userVote": "up",
    "isOwn": true,
    "submitterName": "Alice",     // ← ADMIN ONLY
    "adminComment": null,
    "evaluatedAt": null,
    "attachments": []
  }
}
```

**Anonymity rules**: identical to list endpoint.

---

### `GET /api/ideas/mine`

**Auth**: Required (JWT)

**Response** `200 OK`:
```json
{
  "ideas": [
    {
      "id": 1,
      "isOwn": true,             // ← always true (caller's own ideas)
      "submitterName": "Alice"   // ← always present (caller sees their own name)
    }
  ]
}
```

**Note**: `listBySubmitter` is called with `callerId = submitterId`, so `isOwn` is always `true`. `submitterName` is included because the caller is the author — this is consistent with the Profile page design decision.

---

## Unchanged Endpoints

- `POST /api/ideas` — no changes
- `PATCH /api/ideas/:id` — no changes
- `DELETE /api/ideas/:id` — no changes
- `POST /api/ideas/:id/vote` — no changes
- `DELETE /api/ideas/:id/vote` — no changes
- All `/api/auth/*` endpoints — no changes
