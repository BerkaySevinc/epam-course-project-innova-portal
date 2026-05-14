-- Migration 003: Enhanced idea form — draft support + attachments
-- SQLite does not support ALTER TABLE … MODIFY or ADD CONSTRAINT, so we recreate ideas.
-- Only runs once; tracked via the schema_migrations table.

PRAGMA foreign_keys = OFF;
BEGIN TRANSACTION;

-- 1. Migrations tracking table (idempotent)
CREATE TABLE IF NOT EXISTS schema_migrations (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT    NOT NULL UNIQUE,
  applied_at TEXT    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Recreate ideas table with updated constraints
--    Preserves: id, submitter_id, title, description, category, status,
--               file_path, file_original_name, submitted_at
CREATE TABLE ideas_new (
  id                 INTEGER  PRIMARY KEY AUTOINCREMENT,
  submitter_id       INTEGER  NOT NULL REFERENCES users(id),
  title              TEXT     NOT NULL DEFAULT '',
  description        TEXT     NOT NULL DEFAULT '',
  category           TEXT     NOT NULL DEFAULT 'Other'
                              CHECK (category IN ('Technology','Process','People','Customer Experience','Other')),
  status             TEXT     NOT NULL DEFAULT 'Submitted'
                              CHECK (status IN ('Draft','Submitted','Under Review','Accepted','Rejected')),
  file_path          TEXT,
  file_original_name TEXT,
  submitted_at       DATETIME
);

INSERT INTO ideas_new (id, submitter_id, title, description, category, status,
                       file_path, file_original_name, submitted_at)
SELECT                 id, submitter_id, title, description, category, status,
                       file_path, file_original_name, submitted_at
FROM ideas;

DROP TABLE ideas;
ALTER TABLE ideas_new RENAME TO ideas;

-- 3. Create idea_attachments table (no-op if already exists with matching schema)
CREATE TABLE IF NOT EXISTS idea_attachments (
  id                 INTEGER  PRIMARY KEY AUTOINCREMENT,
  idea_id            INTEGER  NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  file_path          TEXT     NOT NULL,
  file_original_name TEXT     NOT NULL,
  file_size          INTEGER  NOT NULL,
  mime_type          TEXT     NOT NULL,
  uploaded_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 4. Mark migration as applied
INSERT OR IGNORE INTO schema_migrations (name) VALUES ('003-enhanced-idea-form');

COMMIT;
PRAGMA foreign_keys = ON;
