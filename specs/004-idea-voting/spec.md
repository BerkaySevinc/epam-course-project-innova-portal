# Feature Specification: Idea Voting

**Feature Branch**: `004-idea-voting`

**Created**: 2026-05-15

**Status**: Draft

**Input**: User description: "Home sayfasında, kartların yanında yukarı ve aşağı butonları olacak, bu butonlar ile bir nevi karta (idea'ya) oy verilecek, ve kartın yanında bu oy gözükecek. Kişi oyu verdiği veya azalttığı anda bu değişim gözlenmeli. (toplam oy görünecek tüm kullanıcıların) (redditte olduğu gibi bir sistem, ondaki kart ui'ını örnek alabilirsin)"

## Clarifications

### Session 2026-05-15

- Q: What happens when an unauthenticated user clicks a vote button? → A: Show an inline toast/modal ("You must log in to vote" + login button); do not redirect away from the page.
- Q: Should the idea list be sortable by vote score? → A: No — the list retains its existing order (submission date); the vote score is displayed for informational purposes only. Sorting by score is out of scope for this feature.
- Q: Can admin users access vote data (who voted what)? → A: No — votes are anonymous for all roles including admins; only the net score is visible to anyone.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cast a Vote on an Idea (Priority: P1)

An authenticated user browses the home page and sees the idea list. Each idea card displays an upvote button (▲), a downvote button (▼), and the current net vote score between them. The user clicks the upvote button on an idea they find valuable; the score immediately increases by one and the upvote button highlights to indicate their active vote.

**Why this priority**: Core feature — without the ability to cast a vote, no other voting behaviour is possible.

**Independent Test**: Can be fully tested by logging in, navigating to the home page, clicking upvote on any card, and verifying the score increments and the button highlights.

**Acceptance Scenarios**:

1. **Given** an authenticated user is on the home page, **When** they click the upvote (▲) button on an idea, **Then** the net score increases by 1 and the upvote button becomes visually active.
2. **Given** an authenticated user is on the home page, **When** they click the downvote (▼) button on an idea, **Then** the net score decreases by 1 and the downvote button becomes visually active.
3. **Given** a user who is NOT logged in views the home page, **When** they click an upvote or downvote button, **Then** they are prompted to log in and their vote is not recorded.

---

### User Story 2 - Change or Retract a Vote (Priority: P2)

An authenticated user who has already voted on an idea can change their mind. Clicking the already-active vote button retracts the vote (score returns to neutral). Clicking the opposite button switches the vote (score shifts by 2, e.g., from −1 to +1 for an upvote switch).

**Why this priority**: Without the ability to retract or switch, a misclick permanently locks the user's vote — this is critical UX parity with any voting system.

**Independent Test**: Can be fully tested by casting an upvote, then clicking upvote again to verify the score returns to the previous value and the button de-highlights.

**Acceptance Scenarios**:

1. **Given** a user has upvoted an idea, **When** they click the upvote button again, **Then** the vote is retracted, the score decreases by 1, and the button returns to its default (inactive) state.
2. **Given** a user has upvoted an idea, **When** they click the downvote button, **Then** the vote switches: the score decreases by 2, the downvote button becomes active, and the upvote button becomes inactive.
3. **Given** a user has downvoted an idea, **When** they click the upvote button, **Then** the vote switches: the score increases by 2, the upvote button becomes active, and the downvote button becomes inactive.

---

### User Story 3 - View Aggregate Vote Score (Priority: P1)

Any visitor (authenticated or not) viewing the home page can see the aggregate net vote score (total upvotes minus total downvotes) for each idea card. The score reflects all votes cast by all users.

**Why this priority**: The vote score is a key piece of social proof — it must be visible to everyone to convey community sentiment even before voting is attempted.

**Independent Test**: Can be tested independently by seeding several votes in the database and confirming the correct net score is displayed on the card without logging in.

**Acceptance Scenarios**:

1. **Given** an idea has received 5 upvotes and 2 downvotes from various users, **When** any visitor views the home page, **Then** the idea card displays a score of 3.
2. **Given** an idea has no votes, **When** any visitor views the home page, **Then** the idea card displays a score of 0.
3. **Given** a user casts a vote, **When** another user views the same page without refreshing (or after a normal page load), **Then** they see the updated score.

---

### Edge Cases

- What happens when a network error occurs while submitting a vote? The UI must revert the optimistic update and notify the user that the vote could not be saved.
- What score is shown when an idea has no votes? Display 0 (not blank).
- Can a user vote on their own idea? Yes — there is no restriction.
- What happens if the same user tries to vote twice simultaneously (double-click)? Only one vote is recorded; duplicate submissions are idempotent.
- How are very large scores displayed? Large numbers (e.g., 12,400) are abbreviated (e.g., 12.4k) to prevent layout overflow.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Every idea card on the home page MUST display an upvote button (▲), a net vote score, and a downvote button (▼) in a vertically stacked layout beside the card content, consistent with the Reddit card style.
- **FR-002**: The net vote score MUST equal the total number of upvotes minus the total number of downvotes cast by all users for that idea.
- **FR-003**: Authenticated users MUST be able to upvote an idea, increasing its net score by 1.
- **FR-004**: Authenticated users MUST be able to downvote an idea, decreasing its net score by 1.
- **FR-005**: Authenticated users MUST be able to retract an existing vote by clicking the same active vote button again, returning the score to its previous value.
- **FR-006**: Authenticated users MUST be able to switch their vote (upvote → downvote or downvote → upvote) in a single action, shifting the net score by 2.
- **FR-007**: Each user MUST have at most one active vote per idea at any given time.
- **FR-008**: Unauthenticated visitors MUST be able to view vote scores but MUST NOT be able to cast votes; clicking a vote button MUST display an inline toast or modal message ("You must log in to vote") containing a login action — no full-page redirect occurs.
- **FR-009**: The active vote state (upvoted / downvoted / neutral) for the current user MUST be reflected visually on the card buttons (e.g., highlighted colour) immediately after the vote is applied.
- **FR-010**: Vote score changes MUST be reflected in the UI immediately upon user interaction (optimistic update), without requiring a full page reload.
- **FR-011**: If a vote submission fails on the server, the UI MUST revert the optimistic update and display an error message.
- **FR-012**: Vote scores MUST be visible on both the home page idea list and the individual idea detail page.
- **FR-013**: Individual vote authorship MUST NOT be exposed to any user or role — including admins. Only the aggregate net score is accessible.

### Key Entities

- **Vote**: Represents a single user's vote on a single idea. Key attributes: which user cast it, which idea it targets, and the direction (upvote or downvote). Each user–idea pair has at most one Vote record at any time.
- **Idea (extended)**: The existing Idea entity gains a derived attribute — its net vote score — computed from all associated Votes.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A user can cast, switch, or retract a vote and see the updated score reflected on the card within 500 milliseconds of their action under normal network conditions.
- **SC-002**: The correct net vote score (sum of all users' votes) is displayed for every idea card; zero discrepancy between stored votes and displayed score.
- **SC-003**: A user's active vote state (upvoted / downvoted / neutral) is correctly preserved and restored when they navigate away and return to the home page.
- **SC-004**: Unauthenticated vote attempts are blocked 100% of the time — no vote is recorded without a valid authenticated session.
- **SC-005**: Under concurrent voting by multiple users, the net score remains consistent — no race conditions result in lost or duplicated votes.

## Assumptions

- Authenticated users may vote on their own submitted ideas; no self-vote restriction is applied.
- Vote counts start from zero for all existing ideas (no retroactive seed data).
- The vote score displayed is the net score (upvotes − downvotes), not separate upvote/downvote counts, matching Reddit's default display.
- All existing ideas on the platform immediately show the voting UI after the feature is deployed.
- The existing authentication system is reused; no new login/registration changes are needed.
- The idea detail page is in scope for showing the vote widget, but the voting controls on any other page (e.g., admin review panel) are out of scope for this feature.
- Sorting the idea list by vote score is out of scope for this feature; the list order (submission date) is unchanged.
- Votes are anonymous for all roles, including admins. No per-user vote breakdown or vote log is exposed through any interface.
