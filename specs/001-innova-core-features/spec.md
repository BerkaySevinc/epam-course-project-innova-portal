# Feature Specification: Innova Core Features

**Feature Branch**: `001-innova-core-features`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "Build Innova — an internal web application for EPAM where every employee can submit an innovation idea and specially selected jury members evaluate its feasibility."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Employee Registration & Authentication (Priority: P1)

An EPAM employee visits the portal and creates a personal account using their name, email address,
and a password. After registering, they can log in to access the portal and log out when finished.
Users who are not logged in cannot access any feature of the portal.

**Why this priority**: Authentication is the entry point to the entire system. Nothing else works
without it.

**Independent Test**: A new visitor can register, log in, and log out successfully. Accessing any
protected page while logged out redirects to the login screen.

**Acceptance Scenarios**:

1. **Given** a visitor on the registration page, **When** they submit a valid name, email, and
   password, **Then** their account is created and they are logged in automatically.
2. **Given** a visitor tries to register with an email that already exists, **When** they submit
   the form, **Then** they receive a clear error message.
3. **Given** a registered user on the login page, **When** they submit correct credentials,
   **Then** they are redirected to the idea listing page.
4. **Given** a logged-in user, **When** they log out, **Then** their session ends and they are
   redirected to the login page.
5. **Given** a logged-out visitor, **When** they try to access any protected page directly,
   **Then** they are redirected to the login page.

---

### User Story 2 - Idea Submission (Priority: P1)

A logged-in employee submits an innovation idea by filling in a title, a description, and selecting
a category. They may optionally attach a single file (e.g., a document or presentation) to support
their idea. Once submitted, the idea is recorded with a status of "Submitted".

**Why this priority**: Idea submission is the primary purpose of the portal. Without it, there is
nothing to evaluate.

**Independent Test**: A logged-in employee can complete and submit the idea form. The submitted idea
appears with status "Submitted" and the attached file is accessible.

**Acceptance Scenarios**:

1. **Given** a logged-in employee on the submission form, **When** they fill in all required fields
   (title, description, category) and submit, **Then** the idea is saved with status "Submitted"
   and they receive a confirmation.
2. **Given** a logged-in employee, **When** they attach a single file along with the idea form and
   submit, **Then** the file is stored and linked to the idea.
3. **Given** a logged-in employee, **When** they submit the form with a required field empty,
   **Then** the form is not submitted and the empty field is highlighted.
4. **Given** a logged-in employee, **When** they try to attach more than one file, **Then** only
   one file attachment is permitted.

---

### User Story 3 - Idea Listing & Status Tracking (Priority: P2)

A logged-in user can view a list of all submitted ideas. Each idea displays its title, category,
submission date, and current status. The identity of the submitter is intentionally hidden from
regular employees — ideas are evaluated on their own merit. Admins can see the submitter's identity.
The status reflects the idea's progress through the evaluation pipeline:
Submitted → Under Review → Accepted or Rejected.

**Why this priority**: Visibility into submitted ideas and their statuses is essential for both
submitters (to track their own progress) and admins (to manage the pipeline).

**Independent Test**: A logged-in user can see a list of ideas with their current statuses. Status
changes made by an admin are reflected immediately.

**Acceptance Scenarios**:

1. **Given** a logged-in employee on the listing page, **When** the page loads, **Then** they see
   all submitted ideas with title, category, submission date, and status — but no submitter identity.
2. **Given** a logged-in admin on the listing page, **When** the page loads, **Then** they see
   all ideas including the submitter's name.
3. **Given** an idea whose status has been changed by an admin, **When** the submitter views the
   listing, **Then** the updated status is displayed.
4. **Given** ideas in different statuses, **When** a user views the listing, **Then** the status
   of each idea is clearly distinguishable.

---

### User Story 4 - Admin Idea Evaluation (Priority: P2)

A logged-in admin can view all submitted ideas regardless of their current status. The admin can
change an idea's status from "Submitted" to "Under Review" to begin evaluation, and then either
accept or reject it. When accepting or rejecting, the admin must provide a written comment
explaining the decision.

**Why this priority**: Admin evaluation is the other half of the portal's purpose. Without it,
submitted ideas have no outcome.

**Independent Test**: An admin can change an idea's status through the full pipeline and add a
comment on acceptance or rejection. The submitter sees the updated status and the comment.

**Acceptance Scenarios**:

1. **Given** a logged-in admin, **When** they view the idea listing, **Then** they see all ideas
   across all statuses.
2. **Given** an admin viewing a "Submitted" idea, **When** they move it to "Under Review",
   **Then** the idea's status updates accordingly.
3. **Given** an admin reviewing an idea, **When** they accept it with a comment, **Then** the
   idea's status becomes "Accepted" and the comment is stored and visible.
4. **Given** an admin reviewing an idea, **When** they reject it with a comment, **Then** the
   idea's status becomes "Rejected" and the comment is stored and visible.
5. **Given** an admin trying to accept or reject without a comment, **When** they attempt to
   submit the decision, **Then** the action is blocked and they are prompted to add a comment.

---

### Edge Cases

- What happens when a user submits an idea and their account is later deleted?
- If a file upload fails mid-submission, the entire idea submission is rolled back. The user receives a clear error message and the form remains populated so they can retry.
- Can an idea's status be moved backward (e.g., from "Under Review" back to "Submitted")?
- If two admins evaluate the same idea simultaneously, the last write wins. No locking mechanism is applied.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST allow any visitor to register with a name, email address, and password.
- **FR-002**: The system MUST prevent duplicate accounts for the same email address.
- **FR-003**: Registered users MUST be able to log in with their email and password.
- **FR-004**: Logged-in users MUST be able to log out, terminating their session.
- **FR-005**: All portal features MUST be accessible only to authenticated users.
- **FR-006**: Authenticated employees MUST be able to submit an idea with a title, description,
  and category.
- **FR-007**: The idea submission form MUST support attaching a single file. Permitted types: PDF, DOCX, PPTX, XLSX, PNG, JPG, GIF. Maximum file size: 10 MB. Files outside these constraints MUST be rejected with a clear error message before submission.
- **FR-008**: Every submitted idea MUST be assigned the status "Submitted" upon creation.
- **FR-009**: The system MUST support exactly four idea statuses: Submitted, Under Review,
  Accepted, Rejected.
- **FR-010**: Categories MUST be a predefined fixed list, not editable through the portal UI.
  The initial set of categories is: Technology, Process, People, Customer Experience, Other.
- **FR-011**: The idea listing MUST display each idea's title, category, submission date, and
  current status. The submitter's identity MUST be hidden from regular employees but visible to
  admins.
- **FR-011a**: Each idea in the listing MUST be navigable to a dedicated detail page. The detail
  page MUST display the full description, category, submission date, status, file attachment (if
  any), and the admin's comment (if a decision has been made). The submitter's identity follows
  the same visibility rule as the listing: hidden from employees, visible to admins.
- **FR-012**: Admins MUST be able to transition an idea's status through the pipeline:
  Submitted → Under Review → Accepted or Rejected.
- **FR-013**: Admins MUST provide a written comment when accepting or rejecting an idea.
- **FR-014**: The admin comment MUST be stored and visible alongside the idea's evaluation result.
- **FR-015**: The system MUST enforce role separation: only admins can change idea statuses;
  regular users cannot.
- **FR-016**: Admin accounts MUST be pre-seeded in the database at deployment time. There is no
  UI for role assignment or promotion. Regular self-registration always results in an employee role.

### Key Entities

- **User**: An EPAM employee with an account. Has a role (employee or admin), name, email,
  and password credential.
- **Idea**: An innovation submission with title, description, category, status, submission date,
  submitter reference, and optional file attachment.
- **Evaluation**: An admin's decision on an idea, containing the outcome (Accepted/Rejected)
  and a mandatory comment.
- **Category**: A fixed classification label for ideas. The predefined values are: Technology,
  Process, People, Customer Experience, Other. Not editable through the portal.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new employee can register, log in, and submit their first idea in under 5 minutes.
- **SC-002**: An admin can review and make a decision on an idea in under 2 minutes.
- **SC-003**: All idea status changes are reflected in the listing within 1 second of the admin
  action, without requiring a page refresh.
- **SC-004**: 100% of submitted ideas are assigned a status at all times — no idea exists in
  an undefined state.
- **SC-005**: An unauthenticated user cannot access any idea data or submit any form under
  any circumstances.
- **SC-006**: A user session expires after 8 hours of issue time. Upon expiry, the user is
  redirected to the login page and must re-authenticate. No automatic session renewal occurs.

## Assumptions

- Users register with a standard email and password. No EPAM Single Sign-On (SSO) integration
  is in scope for this phase.
- A single file attachment per idea is supported. Permitted types: PDF, DOCX, PPTX, XLSX, PNG,
  JPG, GIF. Maximum file size: 10 MB.
- The status progression is one-directional: an idea cannot be moved backward through the
  pipeline once advanced.
- There is no notification system (email alerts, in-app notifications) in scope for this phase.
- There is no pagination or search/filter on the idea listing in scope for this phase.
- An idea cannot be edited or deleted after submission.
- Idea categories are a fixed predefined list: Technology, Process, People, Customer Experience,
  Other. They are not manageable through the portal UI.
- Submitter identity is anonymous to regular employees across the entire portal (listing and
  detail views). Only admins can see who submitted an idea.
- Admin accounts are created by directly seeding the database at deployment. No admin
  self-registration or in-app role promotion exists.

## Clarifications

### Session 2026-05-15

- Q: Does clicking on an idea in the listing open a dedicated detail page, or is all information shown inline? → A: A separate dedicated detail page opens, showing the full description, file attachment, and admin comment.
- Q: If a file upload fails during idea submission, should the entire submission be rolled back or should the idea be saved without the file? → A: The entire submission is rolled back; the user sees a clear error message and the form remains populated for retry.
- Q: What are the specific allowed file types and maximum file size for attachments? → A: PDF, DOCX, PPTX, XLSX, PNG, JPG, GIF; maximum 10 MB.
- Q: How long should a JWT session token remain valid, and what happens when it expires? → A: 8-hour token; on expiry the user is redirected to the login page and must re-authenticate (no auto-refresh).
- Q: If two admins evaluate the same idea simultaneously, what should happen? → A: Last-write-wins; no locking mechanism required.
