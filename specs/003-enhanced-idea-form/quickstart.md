# Quickstart: Enhanced Idea Submission Form

**Branch**: `003-enhanced-idea-form` | **Date**: 2026-05-15

---

## What This Feature Adds

- **Multiple file attachments** — up to 5 files (images + documents) per idea submission
- **Draft management** — save ideas as drafts, resume editing across sessions, and submit when ready
- **Auto-save** — form automatically saves a draft after 30 seconds of inactivity

---

## Backend Quickstart

### 1. Schema migration

The `ideas` table is recreated to extend the `status` enum and make `submitted_at` nullable. The `idea_attachments` table is new.

Run the updated `schema.sql` on a fresh database:

```bash
node backend/src/db/seed.js
```

For a live database, apply the migration script (see `backend/src/db/migrations/003-enhanced-idea-form.sql`).

### 2. New service functions

| Function | Location |
|----------|----------|
| `update(ideaId, callerId, data)` | `backend/src/services/ideaService.js` |
| `submit(ideaId, callerId)` | `backend/src/services/ideaService.js` |
| `deleteDraft(ideaId, callerId)` | `backend/src/services/ideaService.js` |
| `removeAttachment(attachmentId, callerId)` | `backend/src/services/ideaService.js` |

### 3. New routes

| Method | Path | Handler |
|--------|------|---------|
| `PATCH` | `/api/ideas/:id` | `ideaService.update` + optional submit |
| `DELETE` | `/api/ideas/:id` | `ideaService.deleteDraft` |
| `DELETE` | `/api/ideas/:id/attachments/:attachmentId` | `ideaService.removeAttachment` |

### 4. Upload middleware update

`upload.js` gains `uploadArray` export (`multer.array('files', 5)`) and adds `image/webp` to `ALLOWED_MIME_TYPES`.

---

## Frontend Quickstart

### Key components changed

| Component | Change |
|-----------|--------|
| `IdeaForm.tsx` | Multi-file picker with per-file remove; "Save Draft" + "Submit" buttons |
| `SubmitIdeaPage.tsx` | Accepts optional `draftId` prop; loads draft data on mount if resuming |
| `IdeaCard.tsx` | Renders "Draft" badge with distinct styling for draft status |
| `ProfileView.tsx` | Shows draft ideas with resume/delete actions |

### New API service methods (frontend/src/services/api.ts)

```typescript
updateDraft(id: number, data: FormData): Promise<IdeaDetail>
submitDraft(id: number): Promise<IdeaDetail>
deleteDraft(id: number): Promise<void>
removeAttachment(ideaId: number, attachmentId: number): Promise<void>
```

### Auto-save flow

1. User types in form → debounce timer resets
2. After 30 s idle with unsaved changes:
   - If no draft yet → `POST /api/ideas` with `status: 'Draft'` → store returned `id`
   - If draft exists → `PATCH /api/ideas/:id`
3. On mount, if a `draftId` is present in state/URL → load existing draft and pre-fill fields

---

## Running Tests (TDD order)

```bash
# Backend unit tests
cd backend && npx vitest run tests/unit/ideaService.test.js

# Backend integration tests
cd backend && npx vitest run tests/integration/

# Frontend unit tests
cd frontend && npx vitest run tests/unit/

# E2E
cd tests/e2e && npx playwright test
```

Tests for this feature derive directly from the acceptance scenarios in `spec.md`. Write failing tests first; implement until green.
