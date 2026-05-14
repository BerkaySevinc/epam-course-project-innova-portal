# Data Model: Enhanced Idea Submission Form

**Branch**: `003-enhanced-idea-form` | **Date**: 2026-05-15

---

## Schema Changes

### 1. Modify `ideas` Table

The following changes are applied as a schema migration in `schema.sql`:

| Change | Detail |
|--------|--------|
| Extend `status` CHECK | Add `'Draft'` as a valid value |
| Make `submitted_at` nullable | Remove `NOT NULL`; set via application when transitioning Draft → Submitted |

```sql
-- ideas table: revised definition
CREATE TABLE IF NOT EXISTS ideas (
  id                 INTEGER  PRIMARY KEY AUTOINCREMENT,
  title              TEXT     NOT NULL DEFAULT '',
  description        TEXT     NOT NULL DEFAULT '',
  category           TEXT     NOT NULL DEFAULT 'Other'
                     CHECK (category IN ('Technology', 'Process', 'People', 'Customer Experience', 'Other')),
  status             TEXT     NOT NULL DEFAULT 'Draft'
                     CHECK (status IN ('Draft', 'Submitted', 'Under Review', 'Accepted', 'Rejected')),
  submitter_id       INTEGER  NOT NULL REFERENCES users(id),
  file_path          TEXT,                          -- legacy; preserved for existing data
  file_original_name TEXT,                          -- legacy; preserved for existing data
  submitted_at       DATETIME                       -- NULL for drafts; set on submission
);
```

> **Migration note**: Existing rows have `status IN ('Submitted','Under Review','Accepted','Rejected')` — no data migration needed. The `submitted_at` column is already populated for all existing rows. The only DDL change required in SQLite is recreating the table (SQLite does not support `ALTER TABLE … MODIFY COLUMN`). The seed script handles re-creation on a fresh database; a migration script handles live databases.

---

### 2. New `idea_attachments` Table

```sql
CREATE TABLE IF NOT EXISTS idea_attachments (
  id                 INTEGER  PRIMARY KEY AUTOINCREMENT,
  idea_id            INTEGER  NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  file_path          TEXT     NOT NULL,
  file_original_name TEXT     NOT NULL,
  file_size          INTEGER  NOT NULL,   -- bytes
  mime_type          TEXT     NOT NULL,
  uploaded_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

**Relationships**:
- One `ideas` row → zero or many `idea_attachments` rows
- Deleting an idea cascades to delete all its attachments

---

## Entity Descriptions

### Idea

Represents a submitted or in-progress innovation idea.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | INTEGER | PK, auto | |
| `title` | TEXT | NOT NULL | Default `''` for drafts; validated ≥3 chars on submission |
| `description` | TEXT | NOT NULL | Default `''` for drafts; validated ≥10 chars on submission |
| `category` | TEXT | CHECK enum | Default `'Other'` for drafts |
| `status` | TEXT | CHECK enum | `Draft` → `Submitted` → `Under Review` → `Accepted`/`Rejected` |
| `submitter_id` | INTEGER | FK → users.id | Set at creation; never changes |
| `file_path` | TEXT | nullable | Legacy single-file column; no longer written for new ideas |
| `file_original_name` | TEXT | nullable | Legacy; backward compat only |
| `submitted_at` | DATETIME | nullable | NULL while Draft; set to CURRENT_TIMESTAMP on submission |

**State machine**:

```
Draft ──► Submitted ──► Under Review ──► Accepted
                                     └──► Rejected
```

Draft → Submitted is triggered by the owner (explicit submit action).  
Submitted → Under Review and onward are triggered by admins (existing flow, unchanged).

**Visibility rules**:

| Caller | Sees Draft ideas? |
|--------|-------------------|
| Owner (submitter) | Yes — own drafts only |
| Other employees | No |
| Admins | No |

---

### IdeaAttachment

Represents a single file attached to an idea.

| Field | Type | Constraints | Notes |
|-------|------|-------------|-------|
| `id` | INTEGER | PK, auto | |
| `idea_id` | INTEGER | FK → ideas.id, CASCADE DELETE | |
| `file_path` | TEXT | NOT NULL | Server-side storage path (UUID filename) |
| `file_original_name` | TEXT | NOT NULL | Original filename as uploaded |
| `file_size` | INTEGER | NOT NULL | File size in bytes |
| `mime_type` | TEXT | NOT NULL | Validated MIME type |
| `uploaded_at` | DATETIME | NOT NULL DEFAULT | |

**Constraints**:
- Maximum 5 attachment rows per `idea_id` (enforced in service layer)
- `mime_type` must be one of the allowed set (enforced in upload middleware)
- `file_size` must be ≤ 10 MB per file (enforced in Multer config)

---

## Allowed MIME Types (updated)

| Type | MIME |
|------|------|
| JPEG | `image/jpeg` |
| PNG | `image/png` |
| GIF | `image/gif` |
| **WebP** (new) | `image/webp` |
| PDF | `application/pdf` |
| DOCX | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| PPTX | `application/vnd.openxmlformats-officedocument.presentationml.presentation` |
| XLSX | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |

---

## Service Layer Changes

### `ideaService.js`

| Function | Change |
|----------|--------|
| `create(submitterId, data)` | Accept `status` param; allow empty title/description for drafts; insert attachments into `idea_attachments` |
| `update(ideaId, callerId, data)` | **New** — update draft fields; add/remove attachments; enforce owner-only |
| `submit(ideaId, callerId)` | **New** — transition Draft → Submitted; validate required fields; set `submitted_at` |
| `deleteDraft(ideaId, callerId)` | **New** — delete draft and cascade attachments; enforce owner-only and Draft status |
| `removeAttachment(attachmentId, callerId)` | **New** — delete a single attachment; verify caller owns the parent idea |
| `list(callerRole)` | Filter: exclude `status = 'Draft'` |
| `listBySubmitter(submitterId)` | Include drafts owned by `submitterId`; exclude others' drafts |
| `getById(id, callerRole, callerId)` | Accept `callerId`; return draft only if `callerId === submitter_id` |
| `mapRow(row, callerRole)` | Attach `attachments` array from joined `idea_attachments` rows |

### `upload.js`

| Change | Detail |
|--------|--------|
| Add `image/webp` | Extend `ALLOWED_MIME_TYPES` |
| Export `uploadArray` | `multer.array('files', 5)` alongside existing `upload.single` |
