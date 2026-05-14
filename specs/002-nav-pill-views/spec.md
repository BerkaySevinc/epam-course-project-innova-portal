# Feature Specification: Navigation Pill Switcher Views

**Feature Branch**: `003-nav-pill-views`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "Add a pill switcher on the left side of the home page with 3 views: (1) the existing home ideas list, (2) a personal profile view showing the user's info and only their submitted ideas, (3) an admin-only review section where admins can view all ideas or filter by status with counts per status."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Navigate Between Views via Pill Switcher (Priority: P1)

Any authenticated user can switch between the Home and Profile views using a pill-style navigation component displayed on the left side of the main page. The active view is highlighted, and switching is instant without a full page reload.

**Why this priority**: The pill switcher is the core navigation mechanism that gates access to all three views. Without it, none of the other stories are reachable.

**Independent Test**: Can be fully tested by logging in as a regular user, verifying the pill switcher renders with "Home" and "Profile" entries (no "Review" entry visible), clicking each pill, and confirming the content area updates accordingly.

**Acceptance Scenarios**:

1. **Given** a logged-in user is on the main page, **When** the page loads, **Then** the pill switcher is visible on the left side with at least two pills: "Home" and "Profile".
2. **Given** the pill switcher is visible, **When** the user clicks "Home", **Then** the existing idea list is displayed in the content area and the "Home" pill is visually active.
3. **Given** the pill switcher is visible, **When** the user clicks "Profile", **Then** the profile view is displayed and the "Profile" pill is visually active.
4. **Given** a regular (non-admin) user, **When** the pill switcher renders, **Then** the "Review" pill is not visible.

---

### User Story 2 — View Personal Profile and Own Ideas (Priority: P2)

An authenticated user can view their personal profile information (name, email, and any other stored fields) alongside a list of only the ideas they have submitted. This gives users a personal space to track their own contributions.

**Why this priority**: Provides immediate personal value to every user and requires no additional roles or permissions.

**Independent Test**: Can be tested by logging in, switching to the "Profile" pill, and verifying that personal details are shown and only the current user's submitted ideas appear in the list.

**Acceptance Scenarios**:

1. **Given** a logged-in user switches to the "Profile" view, **When** the view loads, **Then** the user's name and email are displayed prominently.
2. **Given** a user has submitted 3 ideas, **When** they view the "Profile" view, **Then** exactly those 3 ideas are listed.
3. **Given** a user has submitted no ideas, **When** they view the "Profile" view, **Then** an empty state message is shown (e.g., "You haven't submitted any ideas yet").
4. **Given** the "Profile" view is active, **When** the user's idea list is rendered, **Then** each idea shows at minimum its title and current status.

---

### User Story 3 — Admin Reviews Ideas via Dedicated Review View (Priority: P3)

An admin user can access a "Review" view (third pill) that is hidden from regular users. In this view, the admin sees all submitted ideas and can filter them by status. Each status filter also shows a count badge indicating how many ideas are in that state.

**Why this priority**: Admin-specific functionality; depends on P1 infrastructure. Lower priority than personal profile since it affects fewer users (admins only).

**Independent Test**: Can be tested by logging in as an admin, verifying the "Review" pill appears, switching to it, and confirming status filter tabs with counts render and filter the idea list correctly.

**Acceptance Scenarios**:

1. **Given** a logged-in admin user, **When** the pill switcher renders, **Then** a "Review" pill is visible in addition to "Home" and "Profile".
2. **Given** the admin switches to the "Review" view, **When** the view loads, **Then** all ideas across all users are displayed by default.
3. **Given** the "Review" view is active, **When** the admin selects a specific status filter (e.g., "Submitted"), **Then** only ideas with that status are shown.
4. **Given** the "Review" view is active, **When** each status filter is rendered, **Then** a count badge shows the number of ideas in that status.
5. **Given** a status has zero ideas, **When** the filter badge renders, **Then** it shows "0" (not hidden), so admins are aware of empty states.

---

### Edge Cases

- What happens when a user has no submitted ideas and opens the Profile view?
- How does the Review view behave when there are no ideas at all?
- What if an admin's role is revoked mid-session — does the "Review" pill disappear on the next navigation?
- What if a status count changes while the admin is viewing the Review tab (e.g., a new idea is submitted)?

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The system MUST display a pill-style navigation component for all authenticated users. On desktop viewports (≥768px) it is positioned vertically on the left side of the main content area; on mobile viewports (<768px) it reflows to a horizontal strip at the top of the content area.
- **FR-002**: The pill switcher MUST contain a "Home" pill that renders the existing global idea listing.
- **FR-003**: The pill switcher MUST contain a "Profile" pill that renders the current user's profile information and their submitted ideas only.
- **FR-004**: The "Profile" view MUST display the user's name and email address.
- **FR-005**: The "Profile" view MUST list only the ideas submitted by the currently logged-in user, including at minimum the idea title and status.
- **FR-006**: The "Profile" view MUST display an empty-state message when the user has no submitted ideas.
- **FR-007**: The pill switcher MUST contain a "Review" pill that is visible exclusively to admin users.
- **FR-008**: The "Review" view MUST display all ideas across all users by default. The view is read-only; no accept/reject actions are available within it.
- **FR-008a**: To evaluate (accept or reject) an idea, the admin navigates to the existing idea detail page from within the Review view.
- **FR-009**: The "Review" view MUST allow filtering ideas by status (e.g., Submitted, Under Review, Accepted, Rejected).
- **FR-010**: Each status filter option in the "Review" view MUST display a count badge showing how many ideas carry that status.
- **FR-011**: Switching between pills MUST update the content area without a full page reload.
- **FR-012**: The currently active pill MUST be visually distinguished from inactive pills.
- **FR-013**: Non-admin users MUST NOT see or access the "Review" pill or its content.
- **FR-014**: Any backend data endpoint that serves Review view content (all-user idea listing with status counts) MUST enforce admin role authorization and MUST reject requests from non-admin users with an authorization error.

### Key Entities

- **View**: One of three content panels — Home, Profile, or Review — rendered inside the main page layout.
- **Pill**: A navigation control item representing one view; has active/inactive states and role-based visibility.
- **Status Filter**: A selectable filter in the Review view scoped to a single idea status value; includes a real-time count badge.
- **User Profile**: Displayable subset of the current user's account data (name, email) shown in the Profile view.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Users can switch between any two views in under 1 second with no full page reload.
- **SC-002**: The "Review" pill and its content are inaccessible to 100% of non-admin users (zero unauthorized access incidents).
- **SC-003**: The Profile view accurately reflects only the current user's ideas — zero cross-user data leakage.
- **SC-004**: Status count badges in the Review view are accurate at the time the view is loaded.
- **SC-005**: The pill switcher is usable and correctly laid out on all viewport sizes ≥ 320px wide.

## Clarifications

### Session 2026-05-15

- Q: Can admins accept or reject ideas directly from the Review view, or is evaluation only available on the idea detail page? → A: Review view is read-only; accept/reject is performed exclusively on the idea detail page.
- Q: Should backend API endpoints serving Review view data enforce admin-only access, or is frontend-only hiding sufficient? → A: Backend API endpoints must enforce admin role; non-admin requests must be rejected with an authorization error.
- Q: On small/mobile viewports, should the pill switcher remain on the left or reflow to a different position? → A: On desktop viewports the pill switcher is displayed vertically on the left side; on mobile viewports it reflows to a horizontal strip at the top of the content area.

## Assumptions

- The existing authentication and role system (user vs. admin) is reused without modification.
- The idea statuses used for filtering in the Review view are the same statuses already defined in the core feature: Submitted, Under Review, Accepted, Rejected.
- The Profile view displays read-only user information; editing profile details is out of scope for this feature.
- Status count badges reflect data at the time the Review view is loaded; real-time updates (live counts) are out of scope.
- The pill switcher replaces any existing top-level routing for these views — URL changes per view are not required but are acceptable if already supported by the router.
- The layout positions the pill switcher on the left side of the content area on desktop and at the top on mobile, consistent with the existing glassmorphism UI style.
