# Quickstart: Idea Voting

**Branch**: `004-idea-voting` | **Date**: 2026-05-15

This guide covers everything needed to run and verify the idea voting feature locally.

---

## Prerequisites

- Node.js 20+
- The project running on `main` or `004-idea-voting` branch

---

## 1. Apply the Database Migration

The migration adds the `idea_votes` table. It runs automatically on server startup if the migration runner detects it has not been applied yet (tracked via `schema_migrations`).

To verify manually:

```bash
cd backend
node -e "
  import('./src/db/database.js').then(({ default: db }) => {
    const tables = db.prepare(\"SELECT name FROM sqlite_master WHERE type='table'\").all();
    console.log(tables.map(t => t.name));
  });
"
```

You should see `idea_votes` in the output.

---

## 2. Start the Backend

```bash
cd backend
node src/index.js
# → Innova backend listening on port 3001
```

---

## 3. Start the Frontend

```bash
cd frontend
node node_modules/vite/bin/vite.js
# → http://localhost:5173
```

---

## 4. Smoke Test — Voting via API

Register two test users and vote on an idea to confirm the endpoints work:

```bash
# Register user A
curl -s -X POST http://localhost:3001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","password":"password123"}' | jq .

# Login as user A and capture token
TOKEN=$(curl -s -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com","password":"password123"}' | jq -r .token)

# Upvote idea #1
curl -s -X POST http://localhost:3001/api/ideas/1/vote \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"direction":"up"}' | jq .
# → { "voteScore": 1, "userVote": "up" }

# Switch to downvote
curl -s -X POST http://localhost:3001/api/ideas/1/vote \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"direction":"down"}' | jq .
# → { "voteScore": -1, "userVote": "down" }

# Retract vote
curl -s -X DELETE http://localhost:3001/api/ideas/1/vote \
  -H "Authorization: Bearer $TOKEN" | jq .
# → { "voteScore": 0, "userVote": null }
```

---

## 5. Run Unit Tests

```bash
# Backend
cd backend
npx vitest run tests/unit/ideaService.test.js

# Frontend
cd frontend
npx vitest run tests/unit/VoteWidget.test.tsx
```

---

## 6. Run Integration Tests

```bash
cd backend
npx vitest run tests/integration/ideas.test.js
```

---

## 7. Run Mutation Tests

```bash
# Backend
cd backend
npx stryker run

# Frontend
cd frontend
npx stryker run
```

Mutation score must be ≥ 75% (constitution requirement).

---

## Key Files Reference

| File | Purpose |
|------|---------|
| `backend/src/db/migrations/004-idea-voting.sql` | Creates `idea_votes` table |
| `backend/src/services/ideaService.js` | `castVote()`, `retractVote()`, extended `list()` / `getById()` |
| `backend/src/routes/ideas.js` | `POST /:id/vote`, `DELETE /:id/vote` |
| `frontend/src/components/ideas/VoteWidget.tsx` | Upvote/downvote buttons + score + optimistic update |
| `frontend/src/components/ideas/VoteToast.tsx` | "Log in to vote" inline toast for unauthenticated users |
| `frontend/src/services/api.ts` | `castVote()`, `retractVote()` API functions |
| `frontend/src/types/index.ts` | Extended `Idea` type with `voteScore` and `userVote` |
