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
  title              TEXT     NOT NULL DEFAULT '',
  description        TEXT     NOT NULL DEFAULT '',
  category           TEXT     NOT NULL DEFAULT 'Other'
                     CHECK (category IN ('Technology', 'Process', 'People', 'Customer Experience', 'Other')),
  status             TEXT     NOT NULL DEFAULT 'Submitted'
                     CHECK (status IN ('Draft', 'Submitted', 'Under Review', 'Accepted', 'Rejected')),
  submitter_id       INTEGER  NOT NULL REFERENCES users(id),
  file_path          TEXT,
  file_original_name TEXT,
  submitted_at       DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS idea_attachments (
  id                 INTEGER  PRIMARY KEY AUTOINCREMENT,
  idea_id            INTEGER  NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  file_path          TEXT     NOT NULL,
  file_original_name TEXT     NOT NULL,
  file_size          INTEGER  NOT NULL,
  mime_type          TEXT     NOT NULL,
  uploaded_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS evaluations (
  id           INTEGER  PRIMARY KEY AUTOINCREMENT,
  idea_id      INTEGER  NOT NULL UNIQUE REFERENCES ideas(id),
  evaluator_id INTEGER  NOT NULL REFERENCES users(id),
  comment      TEXT     NOT NULL,
  evaluated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS idea_votes (
  id         INTEGER  PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  idea_id    INTEGER  NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  direction  TEXT     NOT NULL CHECK (direction IN ('up', 'down')),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, idea_id)
);
