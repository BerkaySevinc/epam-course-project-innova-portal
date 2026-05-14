-- Migration 004: Idea voting — upvote/downvote per user per idea
-- Creates idea_votes table with unique(user_id, idea_id) constraint.
-- Tracked via schema_migrations; runs once on first server start after deployment.

BEGIN TRANSACTION;

CREATE TABLE IF NOT EXISTS idea_votes (
  id         INTEGER  PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER  NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  idea_id    INTEGER  NOT NULL REFERENCES ideas(id) ON DELETE CASCADE,
  direction  TEXT     NOT NULL CHECK (direction IN ('up', 'down')),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (user_id, idea_id)
);

INSERT OR IGNORE INTO schema_migrations (name) VALUES ('004-idea-voting');

COMMIT;
