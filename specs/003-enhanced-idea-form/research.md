# Research: Enhanced Idea Submission Form

**Branch**: `003-enhanced-idea-form` | **Date**: 2026-05-15

---

## Decision 1: Multi-File Upload Handling with Multer

**Decision**: Switch from `multer.single('file')` to `multer.array('files', 5)` on the submission endpoint. Enforce a maximum of 5 files per idea via the array limit parameter.

**Rationale**: The project already uses Multer (Principle I); switching from `.single()` to `.array()` requires zero new dependencies. The 5-file limit is set in Multer configuration and also enforced in the service layer.

**Alternatives considered**:
- **Sequential single-file POSTs**: Rejected — requires client-side orchestration, risks partial upload states, and breaks atomicity.
- **Base64 encoding in JSON body**: Rejected — violates the existing multipart/form-data pattern and would require significant body-parser changes.

---

## Decision 2: Attachment Storage — New `idea_attachments` Table

**Decision**: Add a dedicated `idea_attachments` table (id, idea_id FK, file_path, file_original_name, file_size, mime_type, uploaded_at). The legacy `file_path` and `file_original_name` columns on `ideas` are preserved for backward compatibility with existing data but are no longer written for new submissions.

**Rationale**: Storing multiple attachments as a one-to-many relationship is the correct relational model. A JSON column in SQLite is feasible but would make querying, validation, and cascade deletion harder to reason about. The `ON DELETE CASCADE` constraint on `idea_id` ensures attachment rows are cleaned up automatically when an idea is deleted.

**Alternatives considered**:
- **JSON column `attachments TEXT`**: Rejected — complicates querying and foreign key integrity; SQLite has no native JSON path indexing.
- **Extend `file_path` with comma-separated values**: Rejected — violates first normal form; breaks existing `mapRow` logic.

---

## Decision 3: Draft State — Extend `ideas` Status Enum

**Decision**: Add `'Draft'` to the `status` CHECK constraint on the `ideas` table. Make `submitted_at` nullable; it is set to the current timestamp only when the idea transitions from Draft → Submitted. All service-layer queries that list or retrieve ideas for non-owner users explicitly exclude rows where `status = 'Draft'`.

**Rationale**: A single-table approach avoids dual-table logic (syncing a `drafts` table with `ideas`). Drafts share the same entity shape as ideas, so extending the enum is the minimal change. Visibility control via service-layer filters is consistent with the existing admin/employee role split.

**Alternatives considered**:
- **Separate `drafts` table**: Rejected — duplicates schema; requires a "promote draft to idea" operation that moves rows across tables, which is non-atomic in SQLite without explicit transactions.
- **Nullable `is_draft BOOLEAN` column**: Rejected — equivalent complexity but less expressive; status enum is already the canonical state machine.

---

## Decision 4: Draft Editing and Submission — PATCH Endpoint

**Decision**: Introduce `PATCH /api/ideas/:id` to allow updating a draft's fields (title, description, category) and adding/removing attachments. The same endpoint, when called with `{ status: 'Submitted' }`, transitions the draft to the submitted state and sets `submitted_at`. Only the idea owner can PATCH their own draft; submitted/reviewed ideas cannot be modified.

**Rationale**: A single PATCH endpoint covers auto-save and manual submit. Using the existing idea ID as the resource identifier is consistent with REST conventions and the existing `GET /:id` and `PATCH /:id/status` routes.

**Alternatives considered**:
- **Separate `POST /api/drafts/:id/submit`**: Rejected — non-RESTful; creates a parallel resource hierarchy for no benefit.
- **PUT (full replacement)**: Rejected — partial updates via PATCH are more appropriate for auto-save where only some fields change.

---

## Decision 5: Draft Auto-Save — Client-Side Debounce

**Decision**: On the frontend, implement auto-save with a 30-second inactivity debounce: after 30 seconds without any field change, the client PATCHes the current draft. On first keypress with no existing draft ID, it POSTs to create a draft, stores the returned `id`, and subsequent auto-saves become PATCHes.

**Rationale**: A debounced approach avoids excessive API calls during active typing. The client holds the draft ID in component state; there is no new websocket or polling mechanism needed.

**Alternatives considered**:
- **Polling at fixed intervals**: Rejected — sends unnecessary requests when the form is idle; debounce is more efficient.
- **Server-sent events / websockets**: Rejected — over-engineered for a save-on-change pattern; not justified by Principle II (minimal footprint).

---

## Decision 6: WEBP MIME Type Support

**Decision**: Add `image/webp` to the `ALLOWED_MIME_TYPES` set in `upload.js`. This aligns with the spec (FR-002) and the user's confirmed file-type scope (images + documents only).

**Rationale**: WebP is widely used for optimized images and is natively supported by all modern browsers. No dependency change required.

---

## Decision 7: Draft Visibility and Admin Isolation

**Decision**: Drafts are never returned by `list()` (all-ideas query used by admin and employee home), `listBySubmitter()` returns drafts only for the requesting user themselves, and `getById()` returns a draft only if the caller is the owner. The API layer passes `req.user.sub` to service functions that need ownership context.

**Rationale**: This ensures zero accidental admin exposure of draft ideas (SC-005) without a separate permission model.
