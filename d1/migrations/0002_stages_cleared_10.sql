-- Notebook Showdown - raise the stage limit from 5 to 10.
--
-- SQLite cannot ALTER a CHECK constraint in place, so the table is rebuilt.
-- Safe to run on a fresh database too (the copy is a no-op there).
--
--   wrangler d1 execute meme-game-stats --file=d1/migrations/0002_stages_cleared_10.sql

PRAGMA foreign_keys=OFF;

BEGIN;

CREATE TABLE IF NOT EXISTS game_runs_new (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  faction TEXT NOT NULL CHECK(faction IN ('ezhuthachan','washington')),
  stages_cleared INTEGER NOT NULL CHECK(stages_cleared BETWEEN 0 AND 10),
  victory INTEGER NOT NULL CHECK(victory IN (0,1)),
  score INTEGER NOT NULL CHECK(score >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  ip_hash TEXT NOT NULL
);

INSERT OR IGNORE INTO game_runs_new (id, faction, stages_cleared, victory, score, created_at, ip_hash)
  SELECT id, faction, stages_cleared, victory, score, created_at, ip_hash FROM game_runs;

DROP TABLE IF EXISTS game_runs;

ALTER TABLE game_runs_new RENAME TO game_runs;

CREATE INDEX IF NOT EXISTS idx_faction ON game_runs(faction);
CREATE INDEX IF NOT EXISTS idx_created_at ON game_runs(created_at);
CREATE INDEX IF NOT EXISTS idx_ip_hash ON game_runs(ip_hash);

COMMIT;

PRAGMA foreign_keys=ON;
