# Feature Specification: Idea Anonymity

**Feature Branch**: `005-idea-anonymity`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "anonymity (remove names from cards visible to everyone or admins)"

**Revision 2026-05-15**: US2 (admin sees names) removed. Anonymity is now universal — no user, regardless of role, sees a submitter's name on idea cards, the idea list, or the idea detail page. Only the submitter themselves sees a "You" self-indicator on their own ideas.

## Clarifications

### Session 2026-05-15

- Q: On the Profile page, should the submitter's name appear (personal space) or remain hidden? → A: Profile page shows "You" self-indicator instead of the name (consistent anonymity, no raw name exposed).
- Q: Should the self-indicator ("You") appear on the idea detail page as well as the list? → A: Yes, the self-indicator is shown on the detail page too.
- Q: How should the frontend determine ownership for the self-indicator — server-side flag or client-side comparison? → A: Backend returns `isOwn: boolean` on every idea response; frontend relies solely on this field.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Submitter Names Hidden from All Users (Priority: P1)

All users — regardless of role (employee or admin) — browse the idea list and see no submitter names anywhere. All idea cards, the idea detail page, and any other surface display no submitter name or personally identifying information about the author. Anonymity is unconditional and universal.

**Why this priority**: The core privacy guarantee of the feature — anonymous submission is only meaningful if no one's identity is ever revealed, including to admins on general-purpose idea surfaces.

**Independent Test**: Log in as both a regular user and an admin, navigate to the home page, and verify that no submitter name appears on any idea card or on the idea detail page for either role. Can be fully tested without any self-indicator changes.

**Acceptance Scenarios**:

1. **Given** any authenticated user (employee or admin) is logged in, **When** they view the idea list, **Then** no submitter name is displayed on any card.
2. **Given** any authenticated user is logged in, **When** they open an idea's detail page, **Then** no submitter name or author information is visible.
3. **Given** an idea was submitted by the currently logged-in user, **When** they view it in the list or detail page, **Then** they also do not see their own name (only the "You" indicator from US2).

---

### User Story 2 — Submitter Can See Their Own Authorship (Priority: P2)

A user who submitted an idea can see a subtle indicator on their own submissions (e.g., "You") so they can identify their own work in the list without exposing their name to others. This applies to both employee and admin roles.

**Why this priority**: Quality-of-life improvement that allows users to track their own contributions under the universal anonymity model.

**Independent Test**: Log in as a user who has submitted ideas, navigate to the idea list, and verify that their own ideas show a "You" indicator while other ideas show nothing. Then open the detail page of their own idea and verify the indicator also appears there.

**Acceptance Scenarios**:

1. **Given** a user is logged in and has submitted ideas, **When** they view the idea list, **Then** their own idea cards show a self-indicator ("You").
2. **Given** a user opens the detail page of their own idea, **When** they view the page, **Then** a self-indicator ("You") is visible near the author area.
3. **Given** a user is viewing another user's idea, **When** they look at the card or detail page, **Then** no name or indicator is shown.

---

### Edge Cases

- What happens when an idea was submitted before anonymity was enabled? The submitter name is already stored in the database — it must still be hidden from all users after the feature is enabled.
- What if a submitter includes their name in the idea title or description? The anonymity feature does not police content — only the dedicated submitter name field is affected.
- What if a guest (unauthenticated) user views the list? No name is shown (same as any authenticated user).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST hide the submitter's name from ALL users (regardless of role) on all idea surfaces: idea list cards, idea detail page, and the Profile page.
- **FR-002**: The system MUST NOT expose the submitter's identity to any user through any indirect means (e.g., no email, avatar, user ID, or profile link).
- **FR-003**: The system MUST apply anonymity rules regardless of when the idea was submitted (existing and future ideas alike).
- **FR-004**: The system MUST display a self-indicator ("You") on the submitting user's own idea cards, idea detail page, and Profile page when they are logged in, without revealing their name to others.
- **FR-005**: Anonymity visibility rules MUST be enforced on the server side — the submitter's name must never be included in any API response for idea list or detail endpoints.
- **FR-006**: Every idea API response MUST include an `isOwn` boolean field that is `true` when the requesting authenticated user is the submitter, and `false` otherwise. This field MUST NOT be used to infer the submitter's identity.

### Key Entities

- **Idea**: Existing entity. The `submitterName` field is never included in any API response — anonymity is unconditional.
- **User**: Existing entity. The `role` field no longer affects submitter name visibility (all roles are treated equally for anonymity).
- **Self-indicator**: A derived display flag returned to authenticated users indicating whether the idea belongs to them, without revealing the actual name.
- **isOwn flag**: A boolean field (`isOwn`) included in every idea API response. Set to `true` when the requesting user is the submitter of that idea; `false` otherwise. Never exposes the submitter's identity to other users.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: All users (employee and admin) browsing the idea list see zero submitter names across all visible ideas.
- **SC-002**: The server-side API response contains no `submitterName` field on any idea, for any user role.
- **SC-003**: A logged-in user who submitted an idea sees a self-indicator ("You") on their own cards, on the detail page, and on the Profile page; the same surfaces show no indicator to other users.
- **SC-004**: Anonymity applies to all existing ideas in the database — no historical data leaks after the feature is deployed.

## Assumptions

- The submitter's name is already stored in the database and will continue to be stored — anonymity is a display/API filtering concern, not a data deletion requirement.
- All authenticated users (employee and admin) are subject to the same anonymity rules on idea list and detail surfaces.
- Unauthenticated (guest) users are treated the same as authenticated users with respect to anonymity — no name is shown.
- The self-indicator (US2) is a core part of the UX and is not optional.
- No email notification or other channel leaks the submitter identity to any user.
