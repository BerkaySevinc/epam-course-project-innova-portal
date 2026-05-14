# Tasks: Innova Core Features

**Input**: Design documents from `/specs/001-innova-core-features/`

**Prerequisites**: plan.md ✅ | spec.md ✅ | research.md ✅ | data-model.md ✅ | contracts/api.md ✅ | quickstart.md ✅

**Tests**: Included. The project constitution mandates TDD (NON-NEGOTIABLE — Principle V). Test tasks are ordered before their corresponding implementation tasks in every phase. RED must precede GREEN.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no shared dependencies)
- **[Story]**: Which user story this task belongs to (US1–US4)
- Exact file paths are included in every task description

## Path Conventions

```
backend/src/          → Express API source
backend/tests/        → Backend Vitest tests (unit + integration)
frontend/src/         → React + Vite SPA source
frontend/tests/       → Frontend Vitest tests (unit + integration)
tests/e2e/            → Playwright E2E specs
```

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, tooling configuration, and environment setup. No user story tasks may begin until this phase is complete.

- [ ] T001 Initialize backend project — create `backend/` directory; create `backend/package.json` with `"type": "module"`; install production deps (`express`, `better-sqlite3`, `jsonwebtoken`, `bcrypt`, `multer`); install dev deps (`vitest`, `@vitest/coverage-v8`, `nodemon`, `eslint`, `prettier`)
- [ ] T002 [P] Initialize frontend project — scaffold `frontend/` with `npm create vite@latest` using React + TypeScript template; install deps (`react-router-dom`); install dev deps (`@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `vitest`, `@vitest/coverage-v8`, `jsdom`, `tailwindcss`, `postcss`, `autoprefixer`)
- [ ] T003 [P] Install Stryker for backend — add `@stryker-mutator/core` and `@stryker-mutator/vitest-runner` as dev deps in `backend/`; create `backend/stryker.config.json` with vitest runner, `include: ["src/**/*.js"]`, mutation threshold `≥75`
- [ ] T004 [P] Install Stryker for frontend — add `@stryker-mutator/core` and `@stryker-mutator/vitest-runner` as dev deps in `frontend/`; create `frontend/stryker.config.json` with vitest runner, `include: ["src/**/*.ts", "src/**/*.tsx"]`, mutation threshold `≥75`
- [ ] T005 [P] Configure backend tooling — create `backend/.eslintrc.json` (ESLint with recommended rules for Node ESM) and `backend/.prettierrc`; add `"lint": "eslint src tests"` and `"format": "prettier --write ."` scripts to `backend/package.json`
- [ ] T006 [P] Configure frontend tooling — create `frontend/.eslintrc.json` (ESLint with React + TypeScript rules) and `frontend/.prettierrc`; enable `"strict": true` in `frontend/tsconfig.json`; add `"lint"`, `"format"`, `"type-check": "tsc --noEmit"` scripts to `frontend/package.json`
- [ ] T007 [P] Configure Tailwind CSS — run `npx tailwindcss init -p` in `frontend/`; update `frontend/tailwind.config.ts` with `content: ["./index.html", "./src/**/*.{ts,tsx}"]`; replace `frontend/src/index.css` with `@tailwind base; @tailwind components; @tailwind utilities;` plus the project's CSS custom properties (spring easing var, glass surface vars)
- [ ] T008 [P] Configure backend Vitest — create `backend/vitest.config.js` with `test.include: ["tests/**/*.test.js"]`, `coverage.provider: "v8"`, `coverage.thresholds: { lines: 80, branches: 75 }`; add `"test": "vitest run"`, `"test:coverage": "vitest run --coverage"`, `"test:watch": "vitest"` scripts
- [ ] T009 [P] Configure frontend Vitest + React Testing Library — create `frontend/vitest.config.ts` with `environment: "jsdom"`, setup file `tests/setup.ts` that imports `@testing-library/jest-dom/vitest`; same coverage thresholds; add matching scripts
- [ ] T010 [P] Configure Playwright — create `tests/e2e/` directory; create `tests/e2e/playwright.config.ts` with `baseURL: "http://localhost:5173"`, chromium browser, `webServer` config starting both backend (port 3001) and frontend (port 5173) servers before tests
- [ ] T011 Create `backend/.env.example` — include PORT, JWT_SECRET, ADMIN_PASSWORD, FRONTEND_URL, DB_PATH, UPLOAD_DIR with placeholder values and inline comments

**Checkpoint**: All tooling configured — `npm run lint`, `npm run type-check`, and `npm test` (with no test files yet) should each exit cleanly.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core backend infrastructure and shared frontend types. MUST be complete before any user story implementation begins.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [ ] T012 Create `backend/src/db/schema.sql` — DDL for all three tables per data-model.md: `users` (id, name, email UNIQUE, password_hash, role CHECK, created_at), `ideas` (id, title, description, category CHECK, status CHECK DEFAULT 'Submitted', submitter_id FK, file_path, file_original_name, submitted_at), `evaluations` (id, idea_id UNIQUE FK, evaluator_id FK, comment NOT NULL, evaluated_at); all `CREATE TABLE IF NOT EXISTS`
- [ ] T013 Implement `backend/src/db/database.js` — export `better-sqlite3` singleton; on first import: read and exec `schema.sql` via `db.exec(fs.readFileSync(schemaPath, 'utf8'))`; create `UPLOAD_DIR` directory if it does not exist; export `db` instance for use in services and tests
- [ ] T014 Implement `backend/src/db/seed.js` — standalone script (not imported by the app): load `better-sqlite3` DB, read `ADMIN_PASSWORD` from env, hash with `bcrypt.hashSync(password, 10)`, run `INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')` with parameterized query; add `"db:seed": "node src/db/seed.js"` to `backend/package.json`
- [ ] T015 [P] Implement `backend/src/middleware/cors.js` — custom CORS middleware (~20 lines, no `cors` npm package per constitution Principle II): set `Access-Control-Allow-Origin` from `FRONTEND_URL` env, `Allow-Credentials: true`, `Allow-Methods: GET,POST,PATCH,OPTIONS`, `Allow-Headers: Content-Type,Authorization`; handle `OPTIONS` preflight with `res.sendStatus(204)`
- [ ] T016 Implement `backend/src/index.js` — create Express app: apply cors middleware, `express.json()`, `express.static(UPLOAD_DIR, { setHeaders })` at `/uploads`; mount `/api/auth` and `/api/ideas` routers (stubs OK at this stage); add global error handler (500 fallback); `app.listen(PORT)`; add `"dev": "nodemon src/index.js"`, `"start": "node src/index.js"` scripts
- [ ] T017 [P] Create `frontend/src/types/index.ts` — TypeScript interfaces: `User { id, name, email, role: 'employee'|'admin' }`, `Idea { id, title, category, status, submittedAt, submitterName? }`, `IdeaDetail extends Idea { description, fileUrl?, fileOriginalName?, adminComment?, evaluatedAt? }`, `ApiError { error: string }`, `AuthResponse { token, user: User }`; export all
- [ ] T018 [P] Create `frontend/src/services/api.ts` — typed fetch wrapper: read base URL from `import.meta.env.VITE_API_URL`; inject `Authorization: Bearer <token>` header from `localStorage.getItem('token')` on every request; on 401 response clear token and call `window.location.replace('/login')`; export typed async functions: `register(name, email, password)`, `login(email, password)`, `getIdeas()`, `getIdea(id)`, `createIdea(formData: FormData)`, `updateIdeaStatus(id, status, comment?)`

**Checkpoint**: Foundation ready — DB schema is applied, app starts, frontend compiles. User story phases can now proceed.

---

## Phase 3: User Story 1 — Employee Registration & Authentication (Priority: P1) 🎯 MVP

**Goal**: A new visitor can register an account, log in, access the idea portal, and log out. Unauthenticated access to any protected page redirects to the login screen.

**Independent Test**: Register a new account → automatic redirect to /ideas. Log out → redirect to /login. Navigate directly to /ideas while logged out → redirect to /login.

### Tests for User Story 1 ⚠️ Write these first — they MUST fail before implementing

- [ ] T019 [P] [US1] Write failing unit tests for `backend/src/services/authService.js` in `backend/tests/unit/authService.test.js` — AAA pattern; test cases: register() creates user with hashed password (not plaintext) and role 'employee'; register() with duplicate email throws 409 error; login() with correct credentials returns JWT containing `{ sub, role, exp }`; login() with wrong password throws 401 error; generated token expires in 8 hours (`exp - iat === 28800`)
- [ ] T020 [P] [US1] Write failing integration tests for auth routes in `backend/tests/integration/auth.test.js` — spin up Express app with in-memory SQLite fixture; test: `POST /api/auth/register` returns 201 `{token, user}` with valid payload; returns 409 on duplicate email; returns 422 on missing name/email/password; `POST /api/auth/login` returns 200 `{token, user}` with correct credentials; returns 401 with wrong password
- [ ] T021 [P] [US1] Write failing unit tests for `frontend/src/components/auth/RegisterForm.tsx` and `LoginForm.tsx` in `frontend/tests/unit/auth/` — use React Testing Library; test: form renders all expected fields; submit with empty fields shows validation errors without calling API; submit with valid data calls the injected `onSubmit` handler with correct arguments

### Implementation for User Story 1

- [ ] T022 [US1] Implement `backend/src/services/authService.js` — `register(name, email, password)`: validate required fields, check email uniqueness (409 on duplicate), `bcrypt.hash(password, 10)`, INSERT user with role 'employee', return `generateToken(user)` result; `login(email, password)`: find user by email (401 if not found), `bcrypt.compare` (401 on mismatch), return token; `generateToken(user)`: `jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, { expiresIn: '8h' })`; all SQL parameterized
- [ ] T023 [US1] Implement `backend/src/middleware/auth.js` — extract `Authorization: Bearer <token>` header; call `jwt.verify(token, JWT_SECRET)`; on success attach decoded payload to `req.user`; on missing header return 401 `{ error: "Unauthorized" }`; on invalid/expired token return 401 `{ error: "Unauthorized" }`
- [ ] T024 [US1] Implement `backend/src/routes/auth.js` — `POST /api/auth/register`: validate presence of name, email, password (422 on missing); call `authService.register`; return 201 `{ token, user: { id, name, email, role } }`; `POST /api/auth/login`: validate presence; call `authService.login`; return 200 `{ token, user }`; catch and forward errors with appropriate status codes
- [ ] T025 [US1] Create `frontend/src/hooks/useAuth.ts` — React context + hook: on mount read token from `localStorage` and verify expiry (`exp * 1000 > Date.now()`); expose `currentUser: User | null`, `login(email, password)` (calls `api.login`, stores token), `register(name, email, password)` (calls `api.register`, stores token), `logout()` (removes token, navigates to /login); wrap app in `AuthProvider`
- [ ] T026 [P] [US1] Create `frontend/src/components/ui/` primitives — `GlassCard.tsx`: `bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl`; add `will-change: transform` at mount to prevent render snaps; entrance animation (fade + translateY) via CSS with spring easing `cubic-bezier(0.34,1.56,0.64,1)`; `Button.tsx`: primary + secondary variants with spring-eased hover/active scale; `Input.tsx`: glass input with label, error state (red border + error message); all use inline SVG for icons
- [ ] T027 [P] [US1] Create `frontend/src/components/layout/AmbientBackground.tsx` — fixed full-viewport layer (z-index: -1) with 3 slow-drifting gradient blobs implemented via CSS `@keyframes` (no external animation library); blobs use radial-gradient, mix-blend-mode: multiply, will-change: transform; exported as a standalone `<AmbientBackground />` component
- [ ] T028 [P] [US1] Create `frontend/src/components/layout/NavBar.tsx` — glassmorphism top nav (`bg-white/10 backdrop-blur border-b border-white/20`); left: app name with inline SVG icon; right: current user name + logout Button; logout calls `useAuth().logout()`; spring-eased appearance on mount
- [ ] T029 [P] [US1] Create `frontend/src/components/auth/RegisterForm.tsx` — glass form (uses GlassCard + Input + Button primitives): name, email, password fields; client-side required validation before calling `api.register`; shows API error message (e.g., "Email already in use") below submit button; spring entrance animation on mount; `onSuccess` callback prop
- [ ] T030 [P] [US1] Create `frontend/src/components/auth/LoginForm.tsx` — glass form: email, password fields; client-side required validation; shows 401 error as "Invalid email or password"; spring entrance; `onSuccess` callback prop
- [ ] T031 [US1] Create `frontend/src/pages/RegisterPage.tsx` — full page: `<AmbientBackground />` + vertically centered `<GlassCard>` containing `<RegisterForm onSuccess={() => navigate('/ideas')} />`; if already authenticated redirect to /ideas immediately
- [ ] T032 [US1] Create `frontend/src/pages/LoginPage.tsx` — full page: `<AmbientBackground />` + centered `<GlassCard>` with `<LoginForm onSuccess={() => navigate('/ideas')} />`; if already authenticated redirect to /ideas; include link to /register
- [ ] T033 [US1] Implement `frontend/src/App.tsx` — React Router v6: `<BrowserRouter>` with routes: `/` → redirect to `/ideas`, `/login` → `<LoginPage>`, `/register` → `<RegisterPage>`, protected routes wrapped in `<ProtectedRoute>` (checks `useAuth().currentUser`, redirects to `/login` if null or token expired): `/ideas`, `/ideas/new`, `/ideas/:id`; wrap all in `<AuthProvider>`
- [ ] T034 [US1] Write failing E2E tests in `tests/e2e/auth.spec.ts` — 5 test cases matching acceptance scenarios: (1) register with valid data → redirected to /ideas; (2) register with existing email → error message shown; (3) login with correct credentials → /ideas; (4) logged-in user clicks logout → /login; (5) unauthenticated visit to /ideas → /login; use Playwright `page.goto`, `page.fill`, `page.click`, `expect(page).toHaveURL`
- [ ] T035 [US1] Verify US1 — run `cd backend && npm test` (all authService + auth route tests green); run `cd frontend && npm test` (RegisterForm, LoginForm tests green); run `npx playwright test auth.spec.ts` (all 5 E2E scenarios pass); fix any failures before proceeding

**Checkpoint**: A new visitor can register, log in, log out, and be redirected from protected pages — User Story 1 is fully functional and independently testable.

---

## Phase 4: User Story 2 — Idea Submission (Priority: P1)

**Goal**: A logged-in employee can submit an innovation idea with title, description, category, and an optional single file attachment. The submitted idea appears with status "Submitted".

**Independent Test**: A logged-in employee fills the idea form and submits. The idea appears with status "Submitted". An attached PDF is stored and accessible.

### Tests for User Story 2 ⚠️ Write these first — they MUST fail before implementing

- [ ] T036 [P] [US2] Write failing unit tests for `ideaService.create` in `backend/tests/unit/ideaService.test.js` — test cases: `create(userId, data)` inserts idea and returns it with `status: 'Submitted'`; `create` with `file_path` and `file_original_name` stores both fields; `create` with invalid category throws validation error; `create` with empty title throws validation error
- [ ] T037 [P] [US2] Write failing integration tests for `POST /api/ideas` in `backend/tests/integration/ideas.test.js` — test cases: 201 with valid multipart body (title, description, category); 401 when request has no token; 400 when title missing; 415 when file MIME type is disallowed; 413 when file exceeds 10 MB; use `supertest` and a multipart form helper
- [ ] T038 [P] [US2] Write failing unit tests for `frontend/src/components/ideas/IdeaForm.tsx` in `frontend/tests/unit/ideas/IdeaForm.test.tsx` — test cases: renders title, description, category select, file input; submit with empty title shows inline validation error without calling API; category select contains exactly 5 predefined options; file input has correct `accept` attribute; `onSubmit` called with `FormData` containing all fields

### Implementation for User Story 2

- [ ] T039 [US2] Implement `backend/src/middleware/upload.js` — configure `multer`: `storage: multer.diskStorage` with destination = `UPLOAD_DIR`, filename = `uuidv4() + path.extname(originalname)`; `fileFilter(req, file, cb)` checks `file.mimetype` against allowed set (7 MIME types from research.md Decision 3), calls `cb(new Error('File type not allowed'), false)` on mismatch; `limits: { fileSize: 10 * 1024 * 1024 }`; export `upload.single('file')` handler
- [ ] T040 [US2] Implement `ideaService.create` in `backend/src/services/ideaService.js` — `create(submitterId, { title, description, category, file_path, file_original_name })`: validate title (≥3, ≤200 chars), description (≥10 chars), category (must be in enum); INSERT into ideas with parameterized query; return the created idea row
- [ ] T041 [US2] Implement `POST /api/ideas` route in `backend/src/routes/ideas.js` — chain: auth middleware → `upload.single('file')` multer handler → route handler; on multer `LIMIT_FILE_SIZE` error return 413; on multer file filter error return 415; call `ideaService.create`; return 201 `{ idea }`
- [ ] T042 [P] [US2] Create `frontend/src/components/ideas/IdeaForm.tsx` — glass form using GlassCard + Input + Button primitives: `title` text input, `description` textarea, `category` select with 5 predefined options (`<option>` values match backend enum), `file` input with `accept=".pdf,.docx,.pptx,.xlsx,.png,.jpg,.jpeg,.gif"` and `multiple={false}`; shows selected filename; client-side required validation for title, description, category; on submit builds `FormData` and calls injected `onSubmit(formData)`; spring entrance animation
- [ ] T043 [US2] Create `frontend/src/pages/SubmitIdeaPage.tsx` — full page: `<AmbientBackground />`, `<NavBar />`, heading, `<GlassCard>` with `<IdeaForm onSubmit={handleSubmit} />`; `handleSubmit` calls `api.createIdea(formData)`; on success navigate to /ideas with a toast/banner confirmation; on error display error message and keep form populated (do not reset on failure, per spec rollback requirement)
- [ ] T044 [US2] Write failing E2E tests in `tests/e2e/idea-submission.spec.ts` — 4 test cases: (1) submit with all required fields → idea appears on /ideas with status "Submitted"; (2) attach a valid PDF and submit → file accessible at /uploads/...; (3) submit with empty title → title field highlighted, form not submitted; (4) attempt to attach two files → only one file accepted (input is not `multiple`)
- [ ] T045 [US2] Verify US2 — run backend and frontend Vitest; run `npx playwright test idea-submission.spec.ts`; all US2 tests green; fix any failures before proceeding

**Checkpoint**: Employees can submit ideas with optional file attachments — User Story 2 is fully functional and independently testable.

---

## Phase 5: User Story 3 — Idea Listing & Status Tracking (Priority: P2)

**Goal**: All logged-in users see a complete list of submitted ideas with title, category, date, and status. Submitter identity is hidden from employees and visible to admins. Status changes are immediately reflected.

**Independent Test**: A logged-in employee sees all ideas without submitter names. A logged-in admin sees ideas with submitter names. A status change made by an admin is visible in the listing immediately.

### Tests for User Story 3 ⚠️ Write these first — they MUST fail before implementing

- [ ] T046 [P] [US3] Write failing unit tests for `ideaService.list` and `ideaService.getById` in `backend/tests/unit/ideaService.test.js` — test: `list({ role: 'employee' })` returns ideas without `submitter_name`; `list({ role: 'admin' })` returns ideas with `submitter_name`; `getById(id, role)` returns `IdeaDetail` including evaluation `comment` and `evaluatedAt` when present; `getById` with non-existent id returns null
- [ ] T047 [P] [US3] Write failing integration tests for `GET /api/ideas` and `GET /api/ideas/:id` in `backend/tests/integration/ideas.test.js` — test: 200 with `{ ideas: [...] }` for authenticated employee; `submitterName` absent for employee; `submitterName` present for admin; 401 without token; `GET /api/ideas/:id` returns 200 with full `IdeaDetail`; returns 404 for unknown id
- [ ] T048 [P] [US3] Write failing unit tests for `IdeaCard.tsx`, `StatusBadge.tsx`, `IdeaList.tsx` in `frontend/tests/unit/ideas/` — test: `IdeaCard` renders title, category, status badge, and formatted date; `IdeaCard` does not render submitter when `submitterName` is undefined; `StatusBadge` renders correct label and color class per status; `IdeaList` renders skeleton placeholders when `loading=true`; `IdeaList` renders correct count of `IdeaCard` elements when loaded

### Implementation for User Story 3

- [ ] T049 [US3] Implement `ideaService.list` and `ideaService.getById` in `backend/src/services/ideaService.js` — `list(callerRole)`: SELECT ideas LEFT JOIN evaluations LEFT JOIN users; conditionally include `u.name AS submitter_name` only when `callerRole === 'admin'`; parameterized; return array; `getById(id, callerRole)`: same join + `e.comment AS adminComment`, `e.evaluated_at`; return single object or null
- [ ] T050 [US3] Implement `GET /api/ideas` and `GET /api/ideas/:id` routes in `backend/src/routes/ideas.js` — both require auth middleware; call `ideaService.list(req.user.role)` and `ideaService.getById(id, req.user.role)`; return 200 `{ ideas }` or 200 `{ idea }`; return 404 `{ error: "Idea not found" }` when `getById` returns null
- [ ] T051 [P] [US3] Create `frontend/src/components/ideas/StatusBadge.tsx` — pill badge with status label and color: Submitted = blue (`bg-blue-500/20 text-blue-300`), Under Review = amber, Accepted = green, Rejected = red; all colors are Tailwind utility classes; spring entrance animation; accepts `status: Idea['status']` prop
- [ ] T052 [P] [US3] Create `frontend/src/components/ui/Skeleton.tsx` — rectangular skeleton placeholder with animated CSS shimmer (`@keyframes shimmer` using `background: linear-gradient(90deg, ...)` and `background-size: 200%`); accepts `className` prop for sizing; used in `IdeaList` during loading
- [ ] T053 [P] [US3] Create `frontend/src/components/ideas/IdeaCard.tsx` — glassmorphism card (extends GlassCard): displays title, `<StatusBadge>`, category, formatted `submittedAt` date, optional `submitterName` (shown only if present); clickable — navigates to `/ideas/:id` on click; spring entrance animation (staggered delay based on index prop); `will-change: transform` at mount
- [ ] T054 [US3] Create `frontend/src/components/ideas/IdeaList.tsx` — renders 3 `<Skeleton>` placeholders when `loading=true`; transitions from skeletons to real `<IdeaCard>` elements smoothly (no layout snap — reserve height during skeleton phase); shows "No ideas submitted yet" empty state when `ideas.length === 0`; accepts `ideas: Idea[]`, `loading: boolean`
- [ ] T055 [US3] Create `frontend/src/hooks/useIdeas.ts` — `useIdeas()`: fetch `api.getIdeas()` on mount; expose `ideas`, `loading`, `error`; `useIdea(id)`: fetch `api.getIdea(id)` on mount; expose `idea`, `loading`, `error`; both handle 401 redirect
- [ ] T056 [US3] Create `frontend/src/pages/IdeasPage.tsx` — full page: `<AmbientBackground />`, `<NavBar />`, page heading, "Submit Idea" button linking to /ideas/new; uses `useIdeas()` hook; renders `<IdeaList ideas={ideas} loading={loading} />`; graceful late content (skeleton → cards, no abrupt layout shift)
- [ ] T057 [US3] Create `frontend/src/pages/IdeaDetailPage.tsx` — full page: `<AmbientBackground />`, `<NavBar />`, back button to /ideas; uses `useIdea(id)` hook; skeleton during load; on load display: title (heading), status `<StatusBadge>`, category, submittedAt, full description, file download link (if `fileUrl` present, shows `fileOriginalName` as link text), `adminComment` section (if present, shows comment and `evaluatedAt`); submitter name shown only when `currentUser.role === 'admin'`
- [ ] T058 [US3] Write failing E2E tests in `tests/e2e/idea-listing.spec.ts` — 4 test cases: (1) employee listing shows title/category/date/status but no submitter name; (2) admin listing shows submitter name; (3) admin changes idea status → employee refreshes listing → new status visible; (4) different statuses have visually distinct badge colors (check class or color attribute)
- [ ] T059 [US3] Verify US3 — run backend and frontend Vitest; run `npx playwright test idea-listing.spec.ts`; all US3 tests green; fix any failures before proceeding

**Checkpoint**: All logged-in users can browse ideas and track their statuses — User Story 3 is fully functional and independently testable.

---

## Phase 6: User Story 4 — Admin Idea Evaluation (Priority: P2)

**Goal**: Admins can advance an idea through the evaluation pipeline (Submitted → Under Review → Accepted | Rejected) and must provide a written comment when accepting or rejecting.

**Independent Test**: An admin moves an idea through the full pipeline; each status update persists; a mandatory comment is stored alongside Accepted/Rejected decisions and is visible on the detail page.

### Tests for User Story 4 ⚠️ Write these first — they MUST fail before implementing

- [ ] T060 [P] [US4] Write failing unit tests for `ideaService.updateStatus` in `backend/tests/unit/ideaService.test.js` — test: `Submitted → Under Review` succeeds (no comment needed); `Under Review → Accepted` with comment inserts evaluation record and returns updated idea; `Under Review → Rejected` with comment inserts evaluation record; `Submitted → Accepted` (invalid transition) throws 409 error; `Under Review → Accepted` without comment throws 400 error; `Accepted → Rejected` (backward/invalid) throws 409
- [ ] T061 [P] [US4] Write failing integration tests for `PATCH /api/ideas/:id/status` in `backend/tests/integration/ideas.test.js` — test: 200 on valid transition (Submitted→UnderReview); 200 on UnderReview→Accepted with comment; 400 when accepting without comment; 401 unauthenticated; 403 when logged-in user is not admin; 404 for non-existent idea id; 409 on invalid transition
- [ ] T062 [P] [US4] Write failing unit tests for `frontend/src/components/ideas/EvaluationPanel.tsx` in `frontend/tests/unit/ideas/EvaluationPanel.test.tsx` — test: panel is not rendered when `currentUser.role === 'employee'`; renders "Move to Under Review" button when idea status is 'Submitted'; renders "Accept" and "Reject" buttons when status is 'Under Review'; comment textarea is visible only when "Accept" or "Reject" is selected; submit button is disabled when comment is empty; `onStatusChange` called with correct `(status, comment)` args on submit

### Implementation for User Story 4

- [ ] T063 [US4] Implement `backend/src/middleware/requireAdmin.js` — check `req.user?.role === 'admin'`; if not, return 403 `{ error: "Admin access required" }`; to be chained after auth middleware on admin-only routes
- [ ] T064 [US4] Implement `ideaService.updateStatus` in `backend/src/services/ideaService.js` — define allowed transition map; look up current idea status (404 if not found); validate transition against map (409 on invalid); if next status is 'Accepted' or 'Rejected': require non-empty comment (400 on missing), `INSERT INTO evaluations (idea_id, evaluator_id, comment) VALUES (?, ?, ?)` with parameterized query, then `UPDATE ideas SET status = ? WHERE id = ?`; if next status is 'Under Review': `UPDATE ideas SET status = ?` only; return updated `IdeaDetail` via `getById`
- [ ] T065 [US4] Implement `PATCH /api/ideas/:id/status` route in `backend/src/routes/ideas.js` — chain: auth middleware → requireAdmin middleware → route handler; validate `req.body.status` is a non-empty string; call `ideaService.updateStatus(id, req.user.id, status, comment)`; return 200 `{ idea: IdeaDetail }`; map service errors to appropriate HTTP codes
- [ ] T066 [P] [US4] Create `frontend/src/components/ideas/EvaluationPanel.tsx` — glassmorphism panel (GlassCard) rendered only when `currentUser.role === 'admin'`; displays current status; computes valid next states from status; shows action buttons for valid transitions with inline SVG icons; when "Accept" or "Reject" selected, reveals comment textarea with spring animation; submit Button disabled until `comment.trim().length > 0`; on submit calls `onStatusChange(nextStatus, comment)`; spring entrance animation for entire panel
- [ ] T067 [US4] Update `frontend/src/pages/IdeaDetailPage.tsx` — import and conditionally render `<EvaluationPanel>` below the idea detail section when `currentUser.role === 'admin'`; `EvaluationPanel.onStatusChange` calls `api.updateIdeaStatus(id, status, comment)`; on success call `refetch()` from `useIdea` to reload the idea; animate the `<StatusBadge>` transition smoothly on status change (CSS transition, not instant swap)
- [ ] T068 [US4] Write failing E2E tests in `tests/e2e/admin-evaluation.spec.ts` — 5 test cases: (1) admin sees all ideas across all statuses in listing; (2) admin moves 'Submitted' idea to 'Under Review' → status updates in UI; (3) admin accepts 'Under Review' idea with comment → status 'Accepted', comment visible on detail page; (4) admin rejects 'Under Review' idea with comment → status 'Rejected', comment visible; (5) admin attempts to accept without comment → submit button remains disabled / action blocked
- [ ] T069 [US4] Verify US4 — run backend and frontend Vitest; run `npx playwright test admin-evaluation.spec.ts`; all US4 tests green; fix any failures before proceeding

**Checkpoint**: Admins can evaluate ideas through the full pipeline — User Story 4 is fully functional and independently testable. All 4 user stories are now complete.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Mutation testing enforcement, quality gates, security hardening, and UX consistency verification.

- [ ] T070 [P] Run Stryker mutation testing for backend — `cd backend && npx stryker run`; review the mutation report; fix logic in `backend/src/services/` until score is ≥75%; do not add trivial tests — fix the actual code logic or improve test assertions
- [ ] T071 [P] Run Stryker mutation testing for frontend — `cd frontend && npx stryker run`; review report; fix component and hook logic or improve test assertions until score is ≥75%
- [ ] T072 [P] Verify ESLint passes with zero errors — `cd backend && npm run lint` and `cd frontend && npm run lint`; fix any reported issues
- [ ] T073 [P] Verify TypeScript strict mode — `cd frontend && npm run type-check`; fix all TypeScript errors (no `any` casts, no unchecked index access violations)
- [ ] T074 [P] Verify coverage thresholds — `cd backend && npm run test:coverage` (lines ≥80%, branches ≥75%); `cd frontend && npm run test:coverage` (same thresholds); add targeted tests for any uncovered branches
- [ ] T075 Security hardening review — audit `backend/src/`: confirm every SQL statement uses parameterized `db.prepare().run()` or `.get()` (no string interpolation); confirm multer MIME validation is in `fileFilter` (not just extension check); confirm JWT `exp` claim is present in every generated token; add `Content-Security-Policy` header in `backend/src/index.js`
- [ ] T076 [P] Verify responsive layout — manually (or via Playwright viewport tests) check all 5 pages at 320px, 768px, and 1280px widths; fix any Tailwind classes causing overflow, clip, or broken layouts
- [ ] T077 [P] Run full Playwright E2E suite — `npx playwright test` from `tests/e2e/`; all 4 spec files must pass; fix any flaky tests immediately (flaky tests must be fixed or deleted — no skipping per constitution)
- [ ] T078 Validate quickstart.md — follow the setup steps from scratch in a clean directory; update any step that is incorrect, outdated, or missing; confirm `npm run db:seed` creates the admin account and `npm run dev` starts both servers successfully

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies — start immediately
- **Foundational (Phase 2)**: Depends on Phase 1 — blocks all user story phases
- **US1 (Phase 3)**: Depends on Phase 2 — must complete before US2/US3/US4 (auth gates everything)
- **US2 (Phase 4)**: Depends on Phase 2 + US1 (needs auth middleware, needs users to exist)
- **US3 (Phase 5)**: Depends on Phase 2 + US1 + US2 (needs ideas to exist to list them)
- **US4 (Phase 6)**: Depends on Phase 2 + US1 + US3 (admin actions are on the detail page from US3)
- **Polish (Phase 7)**: Depends on all user story phases complete

### User Story Dependencies

| Story | Depends On | Reason |
|-------|-----------|--------|
| US1 (Auth) | Foundational | Auth middleware and DB are required |
| US2 (Submit) | US1 | Submission requires a logged-in user |
| US3 (Listing) | US1, US2 | Listing is only meaningful after ideas exist |
| US4 (Evaluation) | US1, US3 | Admin panel is on the detail page (US3) |

### Within Each User Story

1. Failing tests (RED) → written and verified to fail
2. Backend: service → middleware → route
3. Frontend: hook → components → page
4. E2E spec → written and verified (may fail until steps 2-3 complete)
5. Verify all pass (GREEN)
6. Refactor without breaking tests

---

## Parallel Opportunities

### Phase 1 — All setup tasks are parallelizable

```
T001 (backend init) ──┐
T002 (frontend init) ──┤
T003 (backend Stryker) ─┤
T004 (frontend Stryker)─┤  All parallel
T005 (backend ESLint) ──┤
T006 (frontend ESLint)──┤
T007 (Tailwind) ────────┤
T008 (backend Vitest) ──┤
T009 (frontend Vitest)──┤
T010 (Playwright) ──────┘
```

### Phase 2 — Split backend vs frontend

```
T012→T013→T014 (DB schema, init, seed) ──┐  Sequential
T015 (CORS middleware) ──────────────────┤  Parallel with T012
T017 (TS types) ─────────────────────────┤  Parallel
T018 (API service) ──────────────────────┘  Parallel
```

### Phase 3 — Tests and UI components in parallel

```
T019 (backend unit tests) ──┐  Parallel — different files
T020 (backend integ tests) ─┤
T021 (frontend unit tests) ─┘

T026 (UI primitives) ───────┐  Parallel with T022–T024
T027 (AmbientBackground) ───┤
T028 (NavBar) ───────────────┤
T029 (RegisterForm) ─────────┤
T030 (LoginForm) ────────────┘
```

### Phases 4–6 — Test tasks within each phase are parallel

```
Per story: T0xx [P] unit test ──┐
           T0xx [P] integ test ─┤  Always parallel within a story
           T0xx [P] UI test ────┘
```

---

## Parallel Execution Examples

### US1 — Auth (Phase 3)

```bash
# Step 1: Write all failing tests in parallel
Task: "T019 — backend unit tests for authService"
Task: "T020 — backend integration tests for auth routes"
Task: "T021 — frontend unit tests for RegisterForm and LoginForm"

# Step 2: Implement backend (sequential — service before route)
Task: "T022 — authService.js"
Task: "T023 — auth.js middleware"
Task: "T024 — auth routes"

# Step 3: Implement frontend UI components in parallel
Task: "T026 — GlassCard, Button, Input primitives"
Task: "T027 — AmbientBackground"
Task: "T028 — NavBar"
Task: "T029 — RegisterForm"
Task: "T030 — LoginForm"
```

### US4 — Admin Evaluation (Phase 6)

```bash
# Step 1: Write all failing tests in parallel
Task: "T060 — unit tests for ideaService.updateStatus"
Task: "T061 — integration tests for PATCH /api/ideas/:id/status"
Task: "T062 — unit tests for EvaluationPanel"

# Step 2: Implement backend (sequential — service before middleware before route)
Task: "T063 — requireAdmin middleware"
Task: "T064 — ideaService.updateStatus"
Task: "T065 — PATCH /api/ideas/:id/status route"

# Step 3: Implement frontend (panel parallel with page update)
Task: "T066 — EvaluationPanel component"
Task: "T067 — IdeaDetailPage update (add EvaluationPanel)"
```

---

## Implementation Strategy

### MVP First (User Stories 1 + 2 only)

1. Complete Phase 1: Setup
2. Complete Phase 2: Foundational (CRITICAL — blocks everything)
3. Complete Phase 3: US1 — Auth → **validate independently**
4. Complete Phase 4: US2 — Idea Submission → **validate independently**
5. **STOP and VALIDATE**: An employee can register, submit an idea, and see it with status "Submitted"
6. Deploy / demo the MVP

### Incremental Delivery

| Step | Delivered Capability |
|------|---------------------|
| Setup + Foundational | Dev environment running; DB schema applied |
| + US1 | Register, login, logout; protected routing |
| + US2 | Submit ideas with file attachments |
| + US3 | Browse all ideas; status visible |
| + US4 | Admins evaluate ideas through the full pipeline |
| + Polish | Quality gates enforced; production-ready |

### Parallel Team Strategy

With 2+ developers, after Phase 2 completes:

- **Developer A**: US1 → US2 (sequential — US2 needs US1's auth)
- **Developer B**: Shared UI components (AmbientBackground, NavBar, GlassCard primitives) in advance; then US3 once US1 merges
- Merge US1 → both can unblock US3 and US4 work

---

## Notes

- `[P]` tasks operate on different files with no dependency on incomplete tasks — safe to parallelize
- `[Story]` label maps each task to a specific user story for traceability and independent delivery
- Every failing test MUST be verified to actually fail before implementing — do not skip the RED step
- Commit after each logical group (test batch, service, route, component)
- Stop at each story checkpoint to validate the story works in isolation
- Flaky E2E tests must be fixed or deleted immediately — never skipped (constitution requirement)
- All SQL must use parameterized statements — string interpolation in queries is a constitution violation
