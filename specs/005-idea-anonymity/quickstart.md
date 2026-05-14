# Quickstart: Idea Anonymity

**Feature**: 005-idea-anonymity
**Date**: 2026-05-15

---

## What Changed

| Layer | File | Change |
|-------|------|--------|
| Backend service | `backend/src/services/ideaService.js` | `mapRow()` gains `callerId` param → computes `isOwn`; `listBySubmitter()` passes `submitterId` as `callerId` |
| Frontend types | `frontend/src/types/index.ts` | `Idea` interface gains `isOwn: boolean` |
| Frontend card | `frontend/src/components/ideas/IdeaCard.tsx` | Renders "You" badge when `idea.isOwn` and no `submitterName` shown |
| Frontend detail | `frontend/src/pages/IdeaDetailPage.tsx` | Renders "You" badge in author/meta row when `idea.isOwn` |
| Frontend profile | `frontend/src/pages/ProfileView.tsx` | Renders "You" in place of submitter name |

---

## No Migration Needed

Zero database changes. `user_id` is already stored on every `ideas` row.

---

## Testing the Feature

### As a regular user

1. Register a new account and submit an idea.
2. Log out and register a second account.
3. As the second user, browse the idea list → no submitter name visible on any card.
4. Open the idea detail page → no submitter name visible.
5. Log back in as the first user → your own idea shows a **"You"** badge.

### As an admin

1. Log in as `admin@epam.com`.
2. Browse the idea list → submitter names visible on all cards.
3. Open any idea detail page → submitter name visible.

### Profile page

1. Log in as any user who has submitted ideas.
2. Navigate to Profile → all idea cards show **"You"** instead of a name.

---

## Key Files

| File | Purpose |
|------|---------|
| `backend/src/services/ideaService.js` | Core anonymity logic — `mapRow()` |
| `backend/tests/unit/ideaService.test.js` | Unit tests for `isOwn` and `submitterName` visibility |
| `frontend/src/types/index.ts` | `isOwn` field on `Idea` interface |
| `frontend/src/components/ideas/IdeaCard.tsx` | "You" badge rendering |
| `frontend/src/pages/IdeaDetailPage.tsx` | "You" badge on detail page |
| `frontend/src/pages/ProfileView.tsx` | "You" in place of name on Profile |
