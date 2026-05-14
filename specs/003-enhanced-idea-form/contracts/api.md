# API Contracts: Enhanced Idea Submission Form

**Branch**: `003-enhanced-idea-form` | **Date**: 2026-05-15

Base URL: `http://localhost:3001/api`  
Auth header: `Authorization: Bearer <jwt>`

---

## Modified Endpoints

### POST /api/ideas

Creates a new idea or draft. Accepts multiple file attachments.

**Auth**: Required (any authenticated user)  
**Change from v1**: Now accepts `status: 'Draft'`, multiple files via `files[]`, and relaxed field validation for drafts.

#### Request

```http
POST /api/ideas
Authorization: Bearer <jwt>
Content-Type: multipart/form-data
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | No (draft) / Yes (submit) | Min 3, max 200 chars when submitting |
| `description` | string | No (draft) / Yes (submit) | Min 10 chars when submitting |
| `category` | string | No (draft) / Yes (submit) | One of the 5 valid categories |
| `status` | string | No | `'Draft'` or `'Submitted'` (default: `'Submitted'`) |
| `files` | file[] | No | Up to 5 files; each ≤ 10 MB; allowed MIME types only |

#### Response 201 Created

```json
{
  "idea": {
    "id": 12,
    "title": "My Draft Idea",
    "description": "",
    "category": "Other",
    "status": "Draft",
    "submittedAt": null,
    "attachments": [
      {
        "id": 3,
        "originalName": "mockup.png",
        "size": 204800,
        "mimeType": "image/png",
        "url": "/uploads/a1b2c3d4.png"
      }
    ]
  }
}
```

`attachments` is an empty array `[]` when no files were uploaded.  
`submittedAt` is `null` for drafts; an ISO 8601 datetime string for submitted ideas.

#### Error Responses

| Status | Body | Condition |
|--------|------|-----------|
| 400 | `{ "error": "Title, description, and category are required" }` | Submitting without required fields |
| 400 | `{ "error": "Maximum 5 attachments per idea" }` | More than 5 files sent |
| 401 | `{ "error": "Unauthorized" }` | Missing or expired JWT |
| 413 | `{ "error": "File exceeds 10 MB limit" }` | Individual file too large |
| 415 | `{ "error": "File type not allowed" }` | Unsupported MIME type |

---

## New Endpoints

### PATCH /api/ideas/:id

Updates a draft idea's fields and/or adds new attachments. Can also submit a draft.

**Auth**: Required (owner only)  
**Restriction**: Only ideas with `status = 'Draft'` can be updated.

#### Request

```http
PATCH /api/ideas/12
Authorization: Bearer <jwt>
Content-Type: multipart/form-data
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `title` | string | No | Replaces existing title if provided |
| `description` | string | No | Replaces existing description if provided |
| `category` | string | No | Replaces existing category if provided |
| `status` | string | No | Set to `'Submitted'` to transition draft → submitted |
| `files` | file[] | No | New files to add; total attachments must not exceed 5 |

#### Response 200 OK

```json
{
  "idea": {
    "id": 12,
    "title": "My Refined Idea",
    "description": "A fuller description now.",
    "category": "Technology",
    "status": "Draft",
    "submittedAt": null,
    "attachments": [
      {
        "id": 3,
        "originalName": "mockup.png",
        "size": 204800,
        "mimeType": "image/png",
        "url": "/uploads/a1b2c3d4.png"
      },
      {
        "id": 7,
        "originalName": "spec.pdf",
        "size": 512000,
        "mimeType": "application/pdf",
        "url": "/uploads/e5f6g7h8.pdf"
      }
    ]
  }
}
```

When `status: 'Submitted'` is sent:

```json
{
  "idea": {
    "id": 12,
    "title": "My Refined Idea",
    "description": "A fuller description now.",
    "category": "Technology",
    "status": "Submitted",
    "submittedAt": "2026-05-15T14:30:00.000Z",
    "attachments": [ ... ]
  }
}
```

#### Error Responses

| Status | Body | Condition |
|--------|------|-----------|
| 400 | `{ "error": "Title, description, and category are required" }` | Submitting without required fields |
| 400 | `{ "error": "Maximum 5 attachments per idea" }` | Adding files would exceed limit |
| 401 | `{ "error": "Unauthorized" }` | Missing or expired JWT |
| 403 | `{ "error": "Forbidden" }` | Caller is not the idea owner |
| 404 | `{ "error": "Idea not found" }` | No idea with given ID |
| 409 | `{ "error": "Only draft ideas can be edited" }` | Idea is not in Draft status |
| 413 | `{ "error": "File exceeds 10 MB limit" }` | Individual file too large |
| 415 | `{ "error": "File type not allowed" }` | Unsupported MIME type |

---

### DELETE /api/ideas/:id

Permanently deletes a draft idea and all its attachments.

**Auth**: Required (owner only)  
**Restriction**: Only ideas with `status = 'Draft'` can be deleted.

#### Request

```http
DELETE /api/ideas/12
Authorization: Bearer <jwt>
```

#### Response 204 No Content

Empty body.

#### Error Responses

| Status | Body | Condition |
|--------|------|-----------|
| 401 | `{ "error": "Unauthorized" }` | Missing or expired JWT |
| 403 | `{ "error": "Forbidden" }` | Caller is not the idea owner |
| 404 | `{ "error": "Idea not found" }` | No idea with given ID |
| 409 | `{ "error": "Only draft ideas can be deleted" }` | Idea is not in Draft status |

---

### DELETE /api/ideas/:id/attachments/:attachmentId

Removes a single attachment from a draft idea.

**Auth**: Required (owner only)  
**Restriction**: Parent idea must have `status = 'Draft'`.

#### Request

```http
DELETE /api/ideas/12/attachments/3
Authorization: Bearer <jwt>
```

#### Response 204 No Content

Empty body.

#### Error Responses

| Status | Body | Condition |
|--------|------|-----------|
| 401 | `{ "error": "Unauthorized" }` | Missing or expired JWT |
| 403 | `{ "error": "Forbidden" }` | Caller does not own the parent idea |
| 404 | `{ "error": "Attachment not found" }` | No attachment with given ID on this idea |
| 409 | `{ "error": "Only draft ideas can be modified" }` | Parent idea is not a draft |

---

## Unchanged Endpoints (Behavior Notes)

### GET /api/ideas

No change to response shape. Drafts are **never** included regardless of caller role.

### GET /api/ideas/mine

Now includes drafts belonging to the authenticated user. Draft ideas appear with `status: 'Draft'` and `submittedAt: null`.

```json
{
  "ideas": [
    {
      "id": 12,
      "title": "My Draft Idea",
      "category": "Other",
      "status": "Draft",
      "submittedAt": null
    },
    {
      "id": 8,
      "title": "Automate onboarding emails",
      "category": "Process",
      "status": "Submitted",
      "submittedAt": "2026-05-10T09:00:00.000Z"
    }
  ]
}
```

### GET /api/ideas/:id

Drafts are returned only when the authenticated caller is the idea owner. Admins and other employees receive `404`.

### GET /api/ideas/stats

No change. Draft ideas are excluded from counts (stats apply only to submitted ideas in the review pipeline).
