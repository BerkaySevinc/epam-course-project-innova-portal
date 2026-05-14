# Feature Specification: Enhanced Idea Submission Form

**Feature Branch**: `003-enhanced-idea-form`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "Daha iyi submit idea formları: multi media support (submit idea formu için), draft management"

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Multi-Media Attachments (Priority: P1)

An employee wants to submit an idea and support it with multiple files — for example, a concept image and a supporting document. The current form only allows one file, forcing the user to either skip assets or manually merge files. With multi-media support, the user can attach multiple relevant files in one submission.

**Why this priority**: Richer submissions enable reviewers to evaluate ideas more thoroughly and reduce back-and-forth. This directly improves the quality of ideas entering the review pipeline.

**Independent Test**: Can be fully tested by attaching multiple files through the submission form and verifying all files are associated with the submitted idea.

**Acceptance Scenarios**:

1. **Given** a user is filling out the idea submission form, **When** they attach multiple files of supported types, **Then** all selected files are listed as pending attachments with their names and sizes shown.
2. **Given** a user has added multiple files, **When** they remove one file from the list, **Then** only that file is removed and others remain.
3. **Given** a user attaches a file exceeding the maximum allowed size, **When** they attempt to add it, **Then** the system rejects the file and shows a clear size-limit message.
4. **Given** a user tries to attach a file of an unsupported type, **When** they attempt to add it, **Then** the system rejects the file with an unsupported-format message.
5. **Given** a user has reached the maximum number of allowed attachments, **When** they try to add another file, **Then** the system prevents the addition and informs the user of the limit.

---

### User Story 2 — Save Idea as Draft (Priority: P1)

An employee starts writing an idea but cannot complete it in one session. They want to save their progress and return later to finish and submit. Draft management lets users save partial ideas, see them in their idea list with a "Draft" label, reopen them, continue editing, and ultimately submit.

**Why this priority**: Without drafts, any interruption causes the user to lose all progress, increasing form abandonment. This is the highest-impact usability improvement in this feature.

**Independent Test**: Can be fully tested by saving a partially filled form as a draft, navigating away, returning to the idea list, reopening the draft, verifying all fields are restored, then completing and submitting.

**Acceptance Scenarios**:

1. **Given** a user is on the idea submission form with at least a title entered, **When** they click "Save as Draft", **Then** the idea is saved with a "Draft" status and the user is taken back to their idea list.
2. **Given** a user has saved a draft, **When** they view their idea list, **Then** the draft is visible with a clearly distinct "Draft" indicator and is not visible to admins.
3. **Given** a user views their draft in the idea list, **When** they open it, **Then** all previously entered fields (title, description, category, attachments) are fully restored for editing.
4. **Given** a user is editing a draft, **When** they click "Submit", **Then** the idea transitions from "Draft" to "Submitted" status and becomes visible for admin review.
5. **Given** a user wants to remove a draft, **When** they delete it, **Then** the draft and all associated attachments are permanently removed.

---

### User Story 3 — Draft Auto-Save (Priority: P3)

An employee is writing an idea and accidentally closes the browser tab or loses connectivity. Auto-save periodically captures the current form state so no progress is lost.

**Why this priority**: This is a safeguard enhancement on top of manual drafts. It reduces friction but is not required for the core draft management feature to be useful.

**Independent Test**: Can be tested by partially filling the form, waiting for the auto-save interval to elapse, closing the tab, reopening the form, and verifying the last saved state is restored.

**Acceptance Scenarios**:

1. **Given** a user has been editing the idea form for the auto-save interval, **When** the interval elapses with unsaved changes, **Then** the system silently saves the form state as a draft.
2. **Given** a user's progress was auto-saved before they navigated away, **When** they return to start a new idea, **Then** the system notifies them of the unsaved draft and offers to resume or discard it.
3. **Given** a user discards the auto-saved draft, **When** they confirm, **Then** the draft is deleted and a blank form is shown.

---

### Edge Cases

- What happens when a user saves a draft with no title or description filled in?
- How does the system handle duplicate file names in the same submission?
- What happens to an in-progress draft if the user's account is deactivated?
- How does the system behave when the user's available storage quota is reached?
- What if a user attempts to submit a draft whose attachments were deleted server-side?
- What happens if an upload fails mid-session for one file out of several?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Users MUST be able to attach multiple files to a single idea submission, up to a defined maximum count.
- **FR-002**: The system MUST support the following file types for attachments: images (JPG, PNG, GIF, WEBP) and documents (PDF, DOCX, PPTX, XLSX). Video and audio files are explicitly out of scope.
- **FR-003**: The system MUST reject any individual file that exceeds the maximum allowed file size and display a descriptive error message to the user.
- **FR-004**: Users MUST be able to remove individual attachments from the pending list before saving or submitting.
- **FR-005**: Users MUST be able to save an in-progress idea as a "Draft" at any point during creation, even if mandatory fields are incomplete.
- **FR-006**: Draft ideas MUST be listed in the user's personal idea list with a visually distinct "Draft" status indicator.
- **FR-007**: Draft ideas MUST NOT appear in any admin review queue or be visible to any user other than the author.
- **FR-008**: Users MUST be able to reopen a draft and have all previously entered field values and attachment references fully restored.
- **FR-009**: Users MUST be able to submit a draft directly from the draft editing view, transitioning it to "Submitted" status.
- **FR-010**: Users MUST be able to permanently delete a draft, including all associated attachments.
- **FR-011**: The system MUST show each pending attachment's file name and size in the form before saving or submitting.
- **FR-012**: The system SHOULD automatically save the current form state as a draft after a defined inactivity interval to prevent data loss.

### Key Entities

- **Media Attachment**: A file associated with an idea, characterized by its name, type, size, and upload status. Multiple attachments may belong to a single idea.
- **Draft Idea**: An idea in progress that has been explicitly saved (or auto-saved) but not yet submitted for review. Contains the same fields as a submitted idea but with "Draft" status and is only accessible to its author.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can attach up to 5 media files in a single idea submission without additional steps.
- **SC-002**: 90% of users who start the idea form and save a draft are able to resume and submit their idea in a subsequent session.
- **SC-003**: Form abandonment rate for the idea submission flow decreases by at least 30% after draft management is introduced.
- **SC-004**: Users receive clear feedback (file name, size, and validation error if applicable) for every file they attempt to attach, with no ambiguity about what is and is not accepted.
- **SC-005**: Draft ideas never appear in admin review queues, ensuring zero accidental premature reviews.
- **SC-006**: Auto-saved draft data is recoverable within 5 minutes of any unintentional session interruption.

## Assumptions

- Maximum number of attachments per idea is 5; this can be adjusted in configuration.
- Maximum file size per individual attachment is 10 MB.
- Video and audio file support is explicitly out of scope. Supported attachment types are limited to images (JPG, PNG, GIF, WEBP) and documents (PDF, DOCX, PPTX, XLSX).
- Drafts are stored persistently on the server, not only in browser-local storage, so they are available across devices.
- Drafts do not expire automatically; they persist until the user submits or deletes them.
- Auto-save interval is 60 seconds of inactivity (P3 feature; does not block P1/P2 delivery).
- Only the submitting user can view, edit, or delete their own drafts.
- The existing authentication system is reused; no new user roles or permissions are introduced.
- The existing idea categories remain unchanged.
