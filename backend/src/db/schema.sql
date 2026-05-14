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
