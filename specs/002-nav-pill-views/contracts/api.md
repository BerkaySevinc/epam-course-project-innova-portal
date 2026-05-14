# API Contracts: Navigation Pill Switcher Views

**Branch**: `002-nav-pill-views` | **Date**: 2026-05-15

Base URL: `http://localhost:3001/api`
Auth header: `Authorization: Bearer <jwt>`

---

## New Endpoints

### GET /api/ideas/mine

Returns only the ideas submitted by the currently authenticated user.

**Auth**: Required (any authenticated user)
**Admin only**: No

#### Request

```http
GET /api/ideas/mine
Authorization: Bearer <jwt>
```

No query parameters.

#### Response 200 OK

```json
{
  "ideas": [
    {
      "id": 7,
      "title": "Automate onboarding emails",
      "category": "Process",
      "status": "Submitted",
      "submittedAt": "2026-05-14T10:22:00.000Z"
    }
  ]
}
```

`ideas` is an empty array `[]` when the user has no submissions.

#### Error Responses

| Status | Body | Condition |
|--------|------|-----------|
| 401 | `{ "error": "Unauthorized" }` | Missing or expired JWT |

---

### GET /api/ideas/stats

Returns per-status counts across all ideas. Admin-only.

**Auth**: Required (admin role)
**Admin only**: Yes — enforced by `requireAdmin` middleware. Non-admin requests receive `403`.

#### Request

```http
GET /api/ideas/stats
Authorization: Bearer <jwt>
```

No query parameters.

#### Response 200 OK

All four statuses are always present, even if their count is 0.

```json
{
  "stats": {
    "Submitted": 5,
    "Under Review": 2,
    "Accepted": 3,
    "Rejected": 1
  }
}
```

#### Error Responses

| Status | Body | Condition |
|--------|------|-----------|
| 401 | `{ "error": "Unauthorized" }` | Missing or expired JWT |
| 403 | `{ "error": "Admin access required" }` | Authenticated but not an admin |

---

## Existing Endpoints (unchanged)

The following endpoints are used by the new views but their contracts are not modified:

| Method | Path | Used by |
|--------|------|---------|
| `GET` | `/api/ideas` | Home view, Review view (idea list) |
| `GET` | `/api/ideas/:id` | Idea detail page (navigate from Review view) |
| `PATCH` | `/api/ideas/:id/status` | Idea detail page (accept/reject — admin only, unchanged) |
