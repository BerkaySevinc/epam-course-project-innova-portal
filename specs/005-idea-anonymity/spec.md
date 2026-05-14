# Feature Specification: Idea Anonymity

**Feature Branch**: `005-idea-anonymity`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "anonymity (remove names from cards visible to everyone or admins)"

## Clarifications

### Session 2026-05-15

- Q: On the Profile page, should the submitter's name appear (personal space) or remain hidden? → A: Profile page shows "You" self-indicator instead of the name (consistent anonymity, no raw name exposed).
- Q: Should the self-indicator ("You") appear on the idea detail page as well as the list? → A: Yes, the self-indicator is shown on the detail page too.
- Q: How should the frontend determine ownership for the self-indicator — server-side flag or client-side comparison? → A: Backend returns `isOwn: boolean` on every idea response; frontend relies solely on this field.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Submitter Names Hidden from Regular Users (Priority: P1)

A regular (non-admin) user browses the idea list on the home screen. They cannot see who submitted any idea. All idea cards, the idea detail page, and any other public-facing view display no submitter name or any personally identifying information about the author.

**Why this priority**: The core privacy guarantee of the feature — anonymous submission is only meaningful if the submitter's identity is never revealed to peers.

**Independent Test**: Log in as a regular user, navigate to the home page, and verify that no submitter name appears on any idea card or on the idea detail page. Can be fully tested without any admin view changes.

**Acceptance Scenarios**:

1. **Given** a regular user is logged in, **When** they view the idea list, **Then** no submitter name is displayed on any card.
2. **Given** a regular user is logged in, **When** they open an idea's detail page, **Then** no submitter name or author information is visible.
3. **Given** an idea was submitted by the currently logged-in user, **When** they view it in the list or detail page, **Then** they also do not see their own name (consistent anonymity).

---

### User Story 2 — Admin Can See Submitter Names (Priority: P2)

An admin user needs to be able to identify who submitted an idea — for moderation, follow-up, and evaluation purposes. When an admin views the idea list or detail page, the submitter's name is visible.

**Why this priority**: Admins retain accountability visibility; this is an operational necessity for the platform to function. Without it, moderation and evaluation are blind.

**Independent Test**: Log in as an admin, navigate to the home page and an idea detail page, and verify that the submitter's name is displayed. Can be tested independently of US1.

**Acceptance Scenarios**:

1. **Given** an admin is logged in, **When** they view the idea list, **Then** each card displays the submitter's name.
2. **Given** an admin is logged in, **When** they open an idea's detail page, **Then** the submitter's name is visible.
3. **Given** a regular user later becomes an admin, **When** they view the same ideas, **Then** submitter names become visible.

---

### User Story 3 — Submitter Can See Their Own Authorship (Priority: P3)

A user who submitted an idea can see a subtle indicator on their own submissions (e.g., "You" or "Your idea") so they can identify their own work in the list without exposing their name to others.

**Why this priority**: Quality-of-life improvement; the core anonymity feature (US1, US2) works without this. Can be omitted in the first release.

**Independent Test**: Log in as a regular user who has submitted ideas, navigate to the idea list, and verify that their own ideas show a "You" or similar self-indicator while other ideas show nothing. Then open the detail page of their own idea and verify the indicator also appears there.

**Acceptance Scenarios**:

1. **Given** a user is logged in and has submitted ideas, **When** they view the idea list, **Then** their own idea cards show a self-indicator (e.g., "You").
2. **Given** a user opens the detail page of their own idea, **When** they view the page, **Then** a self-indicator (e.g., "You") is visible near the author area.
3. **Given** a user is viewing another user's idea, **When** they look at the card or detail page, **Then** no name or indicator is shown.

---

### Edge Cases

- What happens when an idea was submitted before anonymity was enabled? The submitter name is already stored in the database — it must still be hidden from regular users after the feature is enabled.
- What if a submitter includes their name in the idea title or description? The anonymity feature does not police content — only the dedicated submitter name field is affected.
- What if a guest (unauthenticated) user views the list? No name is shown (same as a regular user).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST hide the submitter's name from regular (non-admin) users on all idea surfaces: idea list cards, idea detail page, and the Profile page.
- **FR-002**: The system MUST display the submitter's name to admin users on all idea surfaces.
- **FR-003**: The system MUST NOT expose the submitter's identity to regular users through any indirect means (e.g., no email, avatar, user ID, or profile link).
- **FR-004**: The system MUST apply anonymity rules regardless of when the idea was submitted (existing and future ideas alike).
- **FR-005**: The system SHOULD display a self-indicator (e.g., "You") on the submitting user's own idea cards, idea detail page, and Profile page when they are logged in, without revealing their name to others.
- **FR-006**: Anonymity visibility rules MUST be enforced on the server side — the submitter's name must not be included in API responses sent to non-admin users.
- **FR-007**: Every idea API response MUST include an `isOwn` boolean field that is `true` when the requesting authenticated user is the submitter, and `false` otherwise. This field MUST NOT be used to infer the submitter's identity.

### Key Entities

- **Idea**: Existing entity. The `submitterName` field on the idea response is conditionally included based on the requesting user's role.
- **User**: Existing entity. The `role` field (admin vs. regular) determines visibility of submitter identity.
- **Self-indicator**: A derived display flag returned to authenticated users indicating whether the idea belongs to them, without revealing the actual name.
- **isOwn flag**: A boolean field (`isOwn`) included in every idea API response. Set to `true` when the requesting user is the submitter of that idea; `false` otherwise. Never exposes the submitter's identity to other users.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A regular user browsing the idea list sees zero submitter names across all visible ideas.
- **SC-002**: An admin user browsing the idea list sees the submitter name on every idea that has one.
- **SC-003**: The server-side API response for regular users contains no `submitterName` field (or returns it as `null`/absent) on any idea.
- **SC-004**: A logged-in user who submitted an idea sees a self-indicator on their own cards, on the detail page, and on the Profile page; the same surfaces show no indicator to other users.
- **SC-005**: Anonymity applies to all existing ideas in the database — no historical data leaks after the feature is deployed.

## Assumptions

- The submitter's name is already stored in the database and will continue to be stored — anonymity is a display/API filtering concern, not a data deletion requirement.
- "Regular user" means any authenticated user who does not have the admin role, including the submitter themselves.
- Unauthenticated (guest) users are treated the same as regular users with respect to anonymity.
- The self-indicator (US3) is a soft requirement and may be deferred if it adds significant complexity.
- The Review screen (admin-only) already shows submitter names and is unchanged by this feature.
- No email notification or other channel leaks the submitter identity to non-admin users.
