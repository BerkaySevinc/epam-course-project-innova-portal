# Data Model: Innova Core Features

**Phase 1 output** — Derived from `spec.md` entities and clarified constraints.

---

## Entities

### User

Represents an EPAM employee account. Role is fixed at registration time.

| Field           | Type     | Constraints                                      |
|-----------------|----------|--------------------------------------------------|
| `id`            | INTEGER  | PRIMARY KEY AUTOINCREMENT                        |
| `name`          | TEXT     | NOT NULL                                         |
| `email`         | TEXT     | NOT NULL, UNIQUE                                 |
| `password_hash` | TEXT     | NOT NULL                                         |
| `role`          | TEXT     | NOT NULL, DEFAULT `'employee'`, CHECK IN (`'employee'`, `'admin'`) |
| `created_at`    | DATETIME | DEFAULT CURRENT_TIMESTAMP                        |

**Validation rules**:
- `email`: must pass RFC-5322 format check (server-side); uniqueness enforced by DB constraint
- `password` (pre-hash): ≥8 characters
- `role`: always `'employee'` on self-registration; `'admin'` only via deployment seed — no UI path exists
- `name`: NOT NULL, ≥1 character

---

### Idea

Represents a single innovation submission. Status advances one-directionally through the evaluation pipeline.

| Field                | Type     | Constraints                                                                                                          |
|----------------------|----------|----------------------------------------------------------------------------------------------------------------------|
| `id`                 | INTEGER  | PRIMARY KEY AUTOINCREMENT                                                                                            |
| `title`              | TEXT     | NOT NULL                                                                                                             |
| `description`        | TEXT     | NOT NULL                                                                                                             |
| `category`           | TEXT     | NOT NULL, CHECK IN (`'Technology'`, `'Process'`, `'People'`, `'Customer Experience'`, `'Other'`)                    |
| `status`             | TEXT     | NOT NULL, DEFAULT `'Submitted'`, CHECK IN (`'Submitted'`, `'Under Review'`, `'Accepted'`, `'Rejected'`)             |
| `submitter_id`       | INTEGER  | NOT NULL, REFERENCES `users(id)`                                                                                     |
| `file_path`          | TEXT     | NULL — stored as a relative path under `uploads/`                                                                   |
| `file_original_name` | TEXT     | NULL — preserved for display; the stored file uses a UUID-based name                                                |
| `submitted_at`       | DATETIME | DEFAULT CURRENT_TIMESTAMP                                                                                            |

**Validation rules**:
- `title`: NOT NULL, ≥3 characters, ≤200 characters
- `description`: NOT NULL, ≥10 characters
- `category`: must be one of the five predefined values
- `file` (if present): MIME type must be in the allowed set (see research.md Decision 3); size ≤10 MB; only one file per idea
- Once submitted, `title`, `description`, `category`, and `submitter_id` are immutable

**State transitions (one-directional)**:

```
Submitted ──→ Under Review ──→ Accepted
                           └──→ Rejected
```

- Any other transition is rejected with HTTP 409 Conflict.
- Backward transitions (e.g., `Under Review` → `Submitted`) are forbidden.
- `Under Review` transition: no comment required or accepted.
- `Accepted` / `Rejected` transition: a non-empty comment is mandatory (creates an `Evaluation` record).

---

### Evaluation

Stores the admin's final decision and mandatory written justification. Created only when an idea transitions to `Accepted` or `Rejected`.

| Field          | Type     | Constraints                                         |
|----------------|----------|-----------------------------------------------------|
| `id`           | INTEGER  | PRIMARY KEY AUTOINCREMENT                           |
| `idea_id`      | INTEGER  | NOT NULL, UNIQUE, REFERENCES `ideas(id)`            |
| `evaluator_id` | INTEGER  | NOT NULL, REFERENCES `users(id)`                    |
| `comment`      | TEXT     | NOT NULL, ≥1 character                              |
| `evaluated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP                           |

**Validation rules**:
- `comment`: must be non-empty; blocking check enforced at the service layer before DB write
- One evaluation per idea (UNIQUE constraint on `idea_id`)
- `evaluator_id` must reference a user with `role = 'admin'`

---

### Category (enum — not a separate table)

Categories are a fixed predefined set stored directly as TEXT in `ideas.category`. They are not editable through the portal UI.

| Value                |
|----------------------|
| `Technology`         |
| `Process`            |
| `People`             |
| `Customer Experience`|
| `Other`              |

---

## Relationships

```
users  ||--o{ ideas       : "submits (submitter_id)"
users  ||--o{ evaluations : "evaluates (evaluator_id)"
ideas  ||--o| evaluations : "has (idea_id)"
```

- One user can submit many ideas.
- One user (admin) can evaluate many ideas.
- Each idea has at most one evaluation (UNIQUE on `evaluations.idea_id`).

---

## Schema SQL

```sql
-- backend/src/db/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id            INTEGER  PRIMARY KEY AUTOINCREMENT,
  name          TEXT     NOT NULL,
  email         TEXT     NOT NULL UNIQUE,
  password_hash TEXT     NOT NULL,
  role          TEXT     NOT NULL DEFAULT 'employee'
                CHECK (role IN ('employee', 'admin')),
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ideas (
  id                 INTEGER  PRIMARY KEY AUTOINCREMENT,
  title              TEXT     NOT NULL,
  description        TEXT     NOT NULL,
  category           TEXT     NOT NULL
                     CHECK (category IN ('Technology', 'Process', 'People', 'Customer Experience', 'Other')),
  status             TEXT     NOT NULL DEFAULT 'Submitted'
                     CHECK (status IN ('Submitted', 'Under Review', 'Accepted', 'Rejected')),
  submitter_id       INTEGER  NOT NULL REFERENCES users(id),
  file_path          TEXT,
  file_original_name TEXT,
  submitted_at       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS evaluations (
  id           INTEGER  PRIMARY KEY AUTOINCREMENT,
  idea_id      INTEGER  NOT NULL UNIQUE REFERENCES ideas(id),
  evaluator_id INTEGER  NOT NULL REFERENCES users(id),
  comment      TEXT     NOT NULL,
  evaluated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

---

## Seed Data

Admin accounts are seeded at deployment time. The seed script hashes the password programmatically using `bcrypt` (≥10 rounds) before inserting, and uses `INSERT OR IGNORE` to remain idempotent across runs.

```js
// backend/src/db/seed.js (representative example)
import bcrypt from 'bcrypt';
import db from './database.js';

const SALT_ROUNDS = 10;
const admins = [
  { name: 'Admin User', email: 'admin@epam.com', password: process.env.ADMIN_PASSWORD }
];

for (const admin of admins) {
  const hash = bcrypt.hashSync(admin.password, SALT_ROUNDS);
  db.prepare(
    'INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)'
  ).run(admin.name, admin.email, hash, 'admin');
}
```

The admin password is supplied via the `ADMIN_PASSWORD` environment variable at deploy time — never hardcoded.

---

## Data Visibility Rules

| Data Field        | Employee (logged-in) | Admin (logged-in) |
|-------------------|----------------------|-------------------|
| Idea title        | ✅ Visible           | ✅ Visible        |
| Idea description  | ✅ Visible           | ✅ Visible        |
| Idea category     | ✅ Visible           | ✅ Visible        |
| Idea status       | ✅ Visible           | ✅ Visible        |
| Submission date   | ✅ Visible           | ✅ Visible        |
| File attachment   | ✅ Visible           | ✅ Visible        |
| Admin comment     | ✅ Visible           | ✅ Visible        |
| Submitter name    | ❌ Hidden            | ✅ Visible        |

Enforced at the API layer: the `GET /api/ideas` and `GET /api/ideas/:id` handlers omit `submitter_name` from the response when the authenticated user's role is `'employee'`.
