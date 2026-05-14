# Research: Innova Core Features

**Phase 0 output** — All unknowns resolved before Phase 1 design.

---

## Decision 1: Test Runner Unification

**Decision**: Use **Vitest** for both frontend and backend unit/integration tests.

**Rationale**: Vitest has a Jest-compatible API, runs natively in Node.js with zero configuration overhead, and pairs seamlessly with Vite on the frontend. Using a single test runner eliminates the cognitive overhead of maintaining two separate test configs (Jest for backend, Vitest for frontend) and reduces the total number of `devDependencies`. Stryker Mutator supports `@stryker-mutator/vitest-runner` for both environments.

**Alternatives considered**:
- *Jest for backend only*: Rejected — adds a second test runner with a separate config and slightly different behavior for ESM modules; no meaningful benefit over Vitest in this context.
- *Jest for both*: Rejected — requires `babel-jest` or `ts-jest` transforms for the Vite frontend; more configuration for no gain.

---

## Decision 2: Database Migration Strategy

**Decision**: **Single `schema.sql` file** applied at server startup via `better-sqlite3`'s `exec()` using `CREATE TABLE IF NOT EXISTS`. Admin seeding runs once via a separate `seed.js` script.

**Rationale**: This is an internal single-instance app backed by a SQLite file. A migration framework (e.g., Knex migrations, Flyway) introduces a dependency and operational complexity that is unjustified for this scope. The `IF NOT EXISTS` guard makes the schema idempotent across restarts. The admin seed uses `INSERT OR IGNORE` to remain safe on repeated runs.

**Alternatives considered**:
- *Knex.js with migrations*: Rejected — Knex adds a significant dependency and query builder that goes beyond the 30-line substitution threshold; `better-sqlite3` raw SQL is sufficient and constitution-aligned.
- *Drizzle ORM*: Rejected — same reasoning; ORM abstraction is unjustified for a three-table schema.

---

## Decision 3: File Storage

**Decision**: **Local disk storage** in `backend/uploads/` served via Express `express.static()`. The relative file path and original filename are stored in the `ideas` table.

**Rationale**: The spec explicitly states local storage via `multer` (constitution-mandated). Cloud storage (S3, GCS) is out of scope. Files are served directly from Express without a separate CDN.

**Implementation notes**:
- `multer` stores files with a UUID-based filename to prevent collisions and path traversal.
- The original filename is preserved in `ideas.file_original_name` for display.
- The `uploads/` directory is added to `.gitignore`.
- `multer`'s `fileFilter` validates MIME type against the allowed set; `limits.fileSize` enforces 10MB.

**Allowed MIME types**:
| Extension | MIME Type |
|-----------|-----------|
| PDF       | `application/pdf` |
| DOCX      | `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| PPTX      | `application/vnd.openxmlformats-officedocument.presentationml.presentation` |
| XLSX      | `application/vnd.openxmlformats-officedocument.spreadsheetml.sheet` |
| PNG       | `image/png` |
| JPG/JPEG  | `image/jpeg` |
| GIF       | `image/gif` |

---

## Decision 4: CORS Handling

**Decision**: **Custom CORS middleware** (~20 lines) — no `cors` npm package.

**Rationale**: The `cors` package can be replaced by ≤30 lines of owned code for this use case (single trusted origin, standard preflight). Per Principle II of the constitution, it MUST be replaced. The middleware sets `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`, `Access-Control-Allow-Credentials`, and handles `OPTIONS` preflight requests.

**Implementation**:
```js
// backend/src/middleware/cors.js
const ALLOWED_ORIGIN = process.env.FRONTEND_URL || 'http://localhost:5173';

export default function corsMiddleware(req, res, next) {
  res.setHeader('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
}
```

---

## Decision 5: JWT Strategy

**Decision**: **Stateless JWT** stored in `localStorage`. Tokens include an `exp` claim set to 8 hours from issuance. No refresh tokens. Logout = delete token from `localStorage`.

**Rationale**: The spec explicitly mandates 8-hour JWT tokens with no auto-refresh (SC-006). A stateless approach avoids the need for a session store, which is appropriate for SQLite-backed apps. `localStorage` is acceptable for an internal EPAM tool where XSS risk is managed by React's JSX escaping and Content-Security-Policy headers.

**Token payload**:
```json
{ "sub": "<user_id>", "role": "employee|admin", "iat": <timestamp>, "exp": <timestamp+8h> }
```

**Server validation**: Every protected route runs the `auth.js` middleware which verifies the token signature and checks `exp`. Expired tokens return HTTP 401.

---

## Decision 6: Status Transition Enforcement

**Decision**: **Server-side state machine** validation in `ideaService.js`. The allowed transition map is:

```
Submitted     → Under Review
Under Review  → Accepted
Under Review  → Rejected
```

Any other transition returns HTTP 409 Conflict. The `comment` field is required (non-empty) when transitioning to `Accepted` or `Rejected`; it is not accepted for `Under Review`.

**Rationale**: Business rule enforcement belongs in the service layer, not in database constraints alone. The DB `CHECK` constraint provides a last-resort guard; the service layer provides a meaningful error response.

---

## Decision 7: Concurrency Model

**Decision**: **Last-write-wins** via SQLite's serialized write model. No optimistic locking.

**Rationale**: The spec explicitly states "last write wins; no locking mechanism required." SQLite's WAL mode serializes concurrent writes naturally. For the expected user volume (internal EPAM tool), write contention is negligible.

---

## Decision 8: Stryker Configuration

**Decision**: `@stryker-mutator/vitest-runner` for both frontend and backend mutation testing.

**Rationale**: Unified with the Vitest decision (Decision 1). Stryker's Vitest runner is stable and supports TypeScript natively.

**Threshold**: Mutation score ≥75% required to pass CI (constitution mandate).

---

## Decision 9: Frontend Routing

**Decision**: **`react-router-dom` v6** for client-side routing. A `<ProtectedRoute>` wrapper component checks for a valid JWT token in `localStorage` and redirects to `/login` if absent or expired.

**Rationale**: `react-router-dom` is justified under Principle II(b) — it provides measurable development velocity and cannot be replaced in ≤30 lines with equivalent features (history management, nested routes, URL params, navigation guards). It is the de-facto standard for React SPA routing with a low maintenance cost.

**Routes**:
| Path | Component | Auth Required | Admin Only |
|------|-----------|---------------|------------|
| `/login` | LoginPage | No | No |
| `/register` | RegisterPage | No | No |
| `/ideas` | IdeasPage | Yes | No |
| `/ideas/new` | SubmitIdeaPage | Yes | No |
| `/ideas/:id` | IdeaDetailPage | Yes | No |

---

## Decision 10: Submission Rollback on File Upload Failure

**Decision**: Use `multer`'s error handling pipeline. If `multer` rejects the file (wrong MIME, too large, disk error), no idea record is created — the entire request is aborted before any DB write.

**Rationale**: The spec mandates full rollback on file upload failure (clarification session 2026-05-15). Since `multer` middleware runs before the route handler, a multer error exits the pipeline before `ideaService.create()` is called. No manual transaction rollback is needed for this case.
