# Tasks: Enhanced Idea Submission Form

**Input**: Design documents from `specs/003-enhanced-idea-form/`

**Branch**: `003-enhanced-idea-form` | **Date**: 2026-05-15

**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/api.md ✅

**Tests**: Minimized per user request — only critical backend service unit tests included (constitution-required TDD minimum).

**User Stories**:
- US1: Multi-Media Attachments (P1)
- US2: Save Idea as Draft (P1)
- US3: Draft Auto-Save (P3)

## Format: `[ID] [P?] [Story?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (US1, US2, US3)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Schema and type foundation that every story depends on.

- [x] T001 Update `backend/src/db/schema.sql` — extend `ideas.status` CHECK to include `'Draft'`; make `submitted_at` nullable; add `idea_attachments` table with `ON DELETE CASCADE`
- [x] T002 Update `backend/src/db/seed.js` — align seed data with new schema (nullable `submitted_at`, new default status)
- [x] T003 [P] Extend `frontend/src/types/index.ts` — add `'Draft'` to `Idea.status` union; make `submittedAt` nullable; add `Attachment` interface (`id`, `originalName`, `size`, `mimeType`, `url`); add `attachments: Attachment[]` to `IdeaDetail`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Backend core changes that gate all user story work.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [x] T004 Update `backend/src/middleware/upload.js` — add `image/webp` to `ALLOWED_MIME_TYPES`; export `uploadArray` as `multer.array('files', 5)` alongside existing `upload.single`
- [x] T005 Update `backend/src/services/ideaService.js` `mapRow()` — LEFT JOIN `idea_attachments` in all queries that call `mapRow`; populate `attachments[]` array on returned idea objects
- [x] T006 Update `backend/src/services/ideaService.js` `list()` — add `WHERE i.status != 'Draft'` filter so drafts are never returned in the global listing
- [x] T007 Update `backend/src/services/ideaService.js` `listBySubmitter()` — return caller's own drafts (no status filter); they are already scoped to `submitter_id`
- [x] T008 Update `backend/src/services/ideaService.js` `getById()` — accept `callerId` param; for a Draft idea, return `null` (→ 404) unless `callerId === row.submitter_id`

**Checkpoint**: Foundation ready — all user story branches can now be opened in parallel.

---

## Phase 3: User Story 1 — Multi-Media Attachments (Priority: P1) 🎯 MVP

**Goal**: Users can attach up to 5 files (images + documents) in a single idea submission; each attachment is listed with its name and size; oversized or unsupported files are rejected with clear messages.

**Independent Test**: Attach 3 files to a new idea submission; verify all 3 appear on the returned idea; attempt a 6th file and verify rejection; attempt an MP4 and verify rejection.

### Tests for User Story 1 (minimized)

> **Write this test FIRST — it MUST fail before T010 is implemented.**

- [~] T009 [P] [US1] Add unit tests for multi-file `create()` to `backend/tests/unit/ideaService.test.js` — assert rows inserted into `idea_attachments`, max-5 enforcement, and returned `attachments[]`

### Implementation for User Story 1

- [x] T010 [US1] Update `backend/src/services/ideaService.js` `create()` — accept `files[]` array; insert each into `idea_attachments`; enforce max-5 limit; allow `status: 'Draft'` with relaxed field validation; stop writing to legacy `file_path`/`file_original_name` columns
- [x] T011 [US1] Update `backend/src/routes/ideas.js` `POST /api/ideas` — switch from `upload.single` to `uploadArray`; pass `req.files` to `ideaService.create()`; handle `LIMIT_FILE_SIZE` and `FILE_TYPE_NOT_ALLOWED` for multi-file scenario; accept optional `status` body field
- [x] T012 [P] [US1] Update `frontend/src/services/api.ts` — update `createIdea()` to accept `FormData` with `files` (multiple) and optional `status` field
- [x] T013 [US1] Rewrite `frontend/src/components/ideas/IdeaForm.tsx` — replace single-file input with multi-file picker (`multiple`); maintain pending-file list state with name + size display; per-file remove button; enforce 5-file client-side cap with inline error; show MIME/size rejection errors returned from API
- [x] T014 [US1] Update `frontend/src/pages/SubmitIdeaPage.tsx` — construct and pass multi-file `FormData` to `api.createIdea()`

**Checkpoint**: User Story 1 is fully functional and independently testable.

---

## Phase 4: User Story 2 — Save Idea as Draft (Priority: P1)

**Goal**: Users can save partial ideas as drafts, resume editing across sessions, submit or permanently delete drafts; drafts are invisible to admins and other users.

**Independent Test**: Save a partially filled form as a draft; navigate away; return to profile; reopen draft; verify all fields restored; click Submit; verify status becomes Submitted and idea is visible in admin review.

### Tests for User Story 2 (minimized)

> **Write these tests FIRST — they MUST fail before T017–T020 are implemented.**

- [~] T015 [P] [US2] Add unit tests for draft CRUD to `backend/tests/unit/ideaService.test.js` — cover `update()` ownership enforcement, `submit()` field validation, `deleteDraft()` cascade, `removeAttachment()` ownership; assert `getById()` returns null for Draft to non-owner

### Implementation for User Story 2 — Backend

- [x] T016 [US2] Add `ideaService.update(ideaId, callerId, data)` to `backend/src/services/ideaService.js` — update draft title/description/category; insert new files into `idea_attachments`; enforce max-5 total; reject if not Draft; reject if caller ≠ owner
- [x] T017 [US2] Add `ideaService.submit(ideaId, callerId)` to `backend/src/services/ideaService.js` — validate required fields; set `submitted_at = CURRENT_TIMESTAMP`; transition status Draft → Submitted; reject if caller ≠ owner
- [x] T018 [US2] Add `ideaService.deleteDraft(ideaId, callerId)` to `backend/src/services/ideaService.js` — delete idea row (CASCADE removes `idea_attachments` and deletes physical files); reject if status ≠ Draft or caller ≠ owner
- [x] T019 [US2] Add `ideaService.removeAttachment(attachmentId, callerId)` to `backend/src/services/ideaService.js` — delete single `idea_attachments` row; verify parent idea is Draft and caller is owner; delete physical file
- [x] T020 [US2] Add `PATCH /api/ideas/:id` to `backend/src/routes/ideas.js` — use `uploadArray`; call `ideaService.update()` for field/file updates; if `body.status === 'Submitted'` call `ideaService.submit()` instead; map 403/404/409 errors
- [x] T021 [US2] Add `DELETE /api/ideas/:id` to `backend/src/routes/ideas.js` — call `ideaService.deleteDraft()`; respond 204; map errors
- [x] T022 [US2] Add `DELETE /api/ideas/:id/attachments/:attachmentId` to `backend/src/routes/ideas.js` — call `ideaService.removeAttachment()`; respond 204; map errors

### Implementation for User Story 2 — Frontend

- [x] T023 [P] [US2] Add `updateDraft()`, `submitDraft()`, `deleteDraft()`, `removeAttachment()` to `frontend/src/services/api.ts`
- [x] T024 [US2] Update `frontend/src/components/ideas/IdeaForm.tsx` — add "Save as Draft" button alongside "Submit"; on save-draft click: POST with `status: 'Draft'` (or PATCH if `draftId` already exists); store returned `draftId` in component state; redirect to profile on success; per-attachment remove calls `api.removeAttachment()` when editing an existing draft
- [x] T025 [US2] Update `frontend/src/pages/SubmitIdeaPage.tsx` — accept optional `draftId` prop/param; on mount with `draftId`, fetch draft via `api.getIdeaById()` and pre-fill `IdeaForm` fields and attachment list
- [x] T026 [US2] Update `frontend/src/components/ideas/IdeaCard.tsx` — render distinct "Draft" badge (different colour/style from other statuses) when `idea.status === 'Draft'`
- [x] T027 [US2] Update `frontend/src/pages/ProfileView.tsx` — show Resume and Delete action buttons on Draft idea cards; Resume navigates to `SubmitIdeaPage` with the draft's ID; Delete calls `api.deleteDraft()` with confirmation prompt, then removes card from list

**Checkpoint**: User Stories 1 and 2 are both fully functional and independently testable.

---

## Phase 5: User Story 3 — Draft Auto-Save (Priority: P3)

**Goal**: Form automatically saves state as a draft after 30 seconds of inactivity; on next visit the user is offered to resume or discard the unsaved draft.

**Independent Test**: Partially fill the form; wait 30 seconds without saving; navigate away; return to the submission form; verify a recovery banner appears; choose Resume and confirm fields are restored; choose Discard and confirm blank form.

### Implementation for User Story 3

- [x] T028 [US3] Add auto-save logic to `frontend/src/components/ideas/IdeaForm.tsx` — debounce field changes with a 30-second timer; on first auto-save with no `draftId`, POST with `status: 'Draft'`; on subsequent auto-saves, PATCH with `draftId`; clear timer on unmount; handle `visibilitychange` to skip auto-save when tab is hidden
- [x] T029 [US3] Add draft-recovery banner to `frontend/src/pages/SubmitIdeaPage.tsx` — on mount check for an existing user draft via `GET /api/ideas/mine` (filter `status === 'Draft'`); if found, display banner with Resume / Discard options; Resume pre-fills form; Discard calls `api.deleteDraft()` and shows blank form
- [x] T030 [US3] Handle auto-save conflict in `frontend/src/components/ideas/IdeaForm.tsx` — if PATCH returns 409 (idea no longer a draft), stop auto-save and show a non-blocking toast informing the user

**Checkpoint**: All three user stories are fully functional and independently testable.

---

## Phase 6: Polish & Cross-Cutting Concerns

- [x] T031 [P] Create `backend/src/db/migrations/003-enhanced-idea-form.sql` — SQLite-compatible migration: recreate `ideas` table preserving existing data; create `idea_attachments` table
- [x] T032 Update `frontend/src/components/ideas/IdeaList.tsx` and `frontend/src/pages/ReviewView.tsx` — verify no draft ideas ever appear (no code change expected; add defensive comment confirming service-layer filter is the guard)
- [x] T033 [P] Add client-side MIME-type and file-size pre-check in `frontend/src/components/ideas/IdeaForm.tsx` — validate each selected file against allowed MIME list and 10 MB cap before sending to server; display inline error and skip upload for invalid files

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: No dependencies — start immediately
- **Phase 2 (Foundational)**: Depends on Phase 1 — BLOCKS all user stories
- **Phase 3 (US1)**: Depends on Phase 2
- **Phase 4 (US2)**: Depends on Phase 2; integrates with US1 frontend components
- **Phase 5 (US3)**: Depends on Phase 4 (requires draft create/delete from US2)
- **Phase 6 (Polish)**: Depends on Phases 3–5

### User Story Dependencies

- **US1** and **US2** both depend on Phase 2 and can start in parallel after it
- **US3** depends on US2 (draft CRUD must exist before auto-save can use it)

### Within Each User Story

- Backend unit test task MUST be written and FAIL before service implementation
- Service functions before route handlers
- API service methods before component changes
- Core component logic before page-level wiring

### Parallel Opportunities

- T001, T002, T003 — different files, can run in parallel
- T004–T008 — different functions, can run in parallel after T001/T002
- T009 and T012 — test and frontend type work, fully independent
- T015 and T023 — test and API service work, fully independent within US2
- T016, T017, T018, T019 — independent service functions, can be parallelized

---

## Parallel Example: User Story 1

```
After Phase 2 completes:

  Thread A (backend)           Thread B (frontend)
  ─────────────────            ───────────────────
  T009 write unit test         T012 update api.ts
  T010 update service          T013 rewrite IdeaForm.tsx
  T011 update route            T014 update SubmitIdeaPage.tsx
```

---

## Implementation Strategy (MVP Scope)

**MVP = Phase 1 + Phase 2 + Phase 3 + Phase 4**

Phase 3 (US1) and Phase 4 (US2) together form the complete user-facing feature: multi-file upload and draft management. Auto-save (Phase 5) is a progressive enhancement and can ship in a follow-up iteration without affecting US1/US2 functionality.

**Total tasks**: 33  
**Per story**: US1 → 6, US2 → 13, US3 → 3, Setup/Foundational → 8, Polish → 3
