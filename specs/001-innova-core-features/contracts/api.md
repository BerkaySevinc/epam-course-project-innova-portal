# API Contract: Innova REST API

**Phase 1 output** — Interface contracts for the Express backend.

**Base URL**: `http://localhost:3001/api` (development)

**Authentication**: Bearer token in `Authorization` header — `Authorization: Bearer <jwt>`

**Content-Type**: `application/json` unless noted otherwise (file upload uses `multipart/form-data`)

---

## Shared Types

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  role: 'employee' | 'admin';
}

interface Idea {
  id: number;
  title: string;
  category: 'Technology' | 'Process' | 'People' | 'Customer Experience' | 'Other';
  status: 'Submitted' | 'Under Review' | 'Accepted' | 'Rejected';
  submittedAt: string;           // ISO 8601
  submitterName?: string;        // Present only when requester is admin
}

interface IdeaDetail extends Idea {
  description: string;
  fileUrl?: string;              // URL to download the attachment, if any
  fileOriginalName?: string;     // Original filename for display
  adminComment?: string;         // Present only if status is Accepted or Rejected
  evaluatedAt?: string;          // ISO 8601, present only if evaluated
}

interface ApiError {
  error: string;
}
```

---

## Auth Endpoints

### POST /api/auth/register

Register a new employee account. Self-registration always results in `role: 'employee'`.

**Request**
```json
{
  "name": "Jane Smith",
  "email": "jane.smith@epam.com",
  "password": "s3cr3tPass"
}
```

| Field      | Type   | Required | Constraints          |
|------------|--------|----------|----------------------|
| `name`     | string | Yes      | ≥1 character         |
| `email`    | string | Yes      | Valid email format   |
| `password` | string | Yes      | ≥8 characters        |

**Responses**

| Status | Body | Condition |
|--------|------|-----------|
| 201 Created | `{ token: string, user: User }` | Account created; token valid for 8 hours |
| 409 Conflict | `{ error: "Email already in use" }` | Duplicate email |
| 422 Unprocessable Entity | `{ error: string }` | Validation failure (missing field, invalid email, short password) |

---

### POST /api/auth/login

Authenticate with email and password.

**Request**
```json
{
  "email": "jane.smith@epam.com",
  "password": "s3cr3tPass"
}
```

| Field      | Type   | Required |
|------------|--------|----------|
| `email`    | string | Yes      |
| `password` | string | Yes      |

**Responses**

| Status | Body | Condition |
|--------|------|-----------|
| 200 OK | `{ token: string, user: User }` | Credentials valid; token valid for 8 hours |
| 401 Unauthorized | `{ error: "Invalid credentials" }` | Unknown email or wrong password |
| 422 Unprocessable Entity | `{ error: string }` | Missing field |

---

## Idea Endpoints

### GET /api/ideas

List all submitted ideas. Submitter name is included only for admins.

**Headers**: `Authorization: Bearer <token>` (required)

**Response 200 OK**
```json
{
  "ideas": [
    {
      "id": 1,
      "title": "Automated onboarding tool",
      "category": "Process",
      "status": "Under Review",
      "submittedAt": "2026-05-15T10:30:00.000Z",
      "submitterName": "Jane Smith"  // omitted for employee role
    }
  ]
}
```

| Status | Body | Condition |
|--------|------|-----------|
| 200 OK | `{ ideas: Idea[] }` | Authenticated |
| 401 Unauthorized | `{ error: "Unauthorized" }` | Missing or invalid/expired token |

---

### POST /api/ideas

Submit a new innovation idea. Optionally attach one file.

**Headers**: `Authorization: Bearer <token>` (required)

**Content-Type**: `multipart/form-data`

| Field         | Type   | Required | Constraints                                          |
|---------------|--------|----------|------------------------------------------------------|
| `title`       | string | Yes      | ≥3 characters, ≤200 characters                       |
| `description` | string | Yes      | ≥10 characters                                       |
| `category`    | string | Yes      | One of the five predefined category values           |
| `file`        | file   | No       | Allowed MIME types; ≤10 MB; at most one file         |

**Response 201 Created**
```json
{
  "idea": {
    "id": 7,
    "title": "Automated onboarding tool",
    "category": "Process",
    "status": "Submitted",
    "submittedAt": "2026-05-15T10:30:00.000Z"
  }
}
```

| Status | Body | Condition |
|--------|------|-----------|
| 201 Created | `{ idea: Idea }` | Idea created successfully |
| 400 Bad Request | `{ error: string }` | Validation failure (missing field, invalid category) |
| 401 Unauthorized | `{ error: "Unauthorized" }` | Missing or invalid/expired token |
| 413 Payload Too Large | `{ error: "File exceeds 10 MB limit" }` | File size exceeds limit |
| 415 Unsupported Media Type | `{ error: "File type not allowed" }` | MIME type not in allowed set |

---

### GET /api/ideas/:id

Retrieve the full detail of a single idea. Submitter name is included only for admins.

**Headers**: `Authorization: Bearer <token>` (required)

**URL Parameters**: `id` — integer idea ID

**Response 200 OK**
```json
{
  "idea": {
    "id": 7,
    "title": "Automated onboarding tool",
    "description": "A tool that automatically handles the onboarding workflow for new joiners...",
    "category": "Process",
    "status": "Accepted",
    "submittedAt": "2026-05-15T10:30:00.000Z",
    "submitterName": "Jane Smith",  // omitted for employee role
    "fileUrl": "/uploads/7c3f2a1b-uuid.pdf",
    "fileOriginalName": "onboarding-proposal.pdf",
    "adminComment": "Well-structured proposal with clear ROI. Approved for pilot.",
    "evaluatedAt": "2026-05-16T09:00:00.000Z"
  }
}
```

| Status | Body | Condition |
|--------|------|-----------|
| 200 OK | `{ idea: IdeaDetail }` | Authenticated, idea found |
| 401 Unauthorized | `{ error: "Unauthorized" }` | Missing or invalid/expired token |
| 404 Not Found | `{ error: "Idea not found" }` | No idea with this ID |

---

### PATCH /api/ideas/:id/status

Advance an idea's status through the evaluation pipeline. Admin only.

**Headers**: `Authorization: Bearer <token>` (required, must be `role: 'admin'`)

**URL Parameters**: `id` — integer idea ID

**Request**
```json
{
  "status": "Accepted",
  "comment": "Well-structured proposal with clear ROI. Approved for pilot."
}
```

| Field     | Type   | Required | Constraints |
|-----------|--------|----------|-------------|
| `status`  | string | Yes      | One of `'Under Review'`, `'Accepted'`, `'Rejected'` |
| `comment` | string | Conditional | Required (non-empty) when `status` is `'Accepted'` or `'Rejected'`; must be absent or null for `'Under Review'` |

**Allowed transitions**:

| Current Status | Allowed Next Status |
|----------------|---------------------|
| `Submitted`    | `Under Review`      |
| `Under Review` | `Accepted`, `Rejected` |
| `Accepted`     | *(none — terminal)* |
| `Rejected`     | *(none — terminal)* |

**Response 200 OK**
```json
{
  "idea": { /* IdeaDetail with updated status and comment */ }
}
```

| Status | Body | Condition |
|--------|------|-----------|
| 200 OK | `{ idea: IdeaDetail }` | Status updated successfully |
| 400 Bad Request | `{ error: "Comment is required when accepting or rejecting an idea" }` | Missing comment for Accept/Reject |
| 400 Bad Request | `{ error: string }` | Other validation failure |
| 401 Unauthorized | `{ error: "Unauthorized" }` | Missing or invalid/expired token |
| 403 Forbidden | `{ error: "Admin access required" }` | Authenticated user is not admin |
| 404 Not Found | `{ error: "Idea not found" }` | No idea with this ID |
| 409 Conflict | `{ error: "Invalid status transition" }` | Transition not allowed by the state machine |

---

## Static File Serving

Uploaded files are served as static assets directly from Express:

```
GET /uploads/:filename
```

No authentication is required to download files (files are served by opaque UUID filename; guessing is not feasible). Files are served with appropriate `Content-Type` and `Content-Disposition: attachment; filename="<original-name>"` headers.

---

## Error Response Format

All error responses follow the same envelope:

```json
{ "error": "<human-readable message>" }
```

HTTP status codes are the primary machine-readable signal; the `error` field is for display and logging.

---

## Security Notes

- All routes except `POST /api/auth/register` and `POST /api/auth/login` require a valid JWT in the `Authorization` header.
- The `PATCH /api/ideas/:id/status` route additionally requires `role: 'admin'` in the token payload.
- Expired tokens (past `exp`) return 401 — the client must redirect to `/login`.
- All SQL queries use parameterized statements; string interpolation in SQL is forbidden.
- File MIME type is validated by `multer`'s `fileFilter`; size is enforced by `limits.fileSize: 10 * 1024 * 1024`.
