-- Notebook Showdown - anonymous faction statistics (Cloudflare D1 / SQLite)
CREATE TABLE IF NOT EXISTS game_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  faction TEXT NOT NULL CHECK(faction IN ('ezhuthachan','washington')),
  stages_cleared INTEGER NOT NULL CHECK(stages_cleared BETWEEN 0 AND 10),
  victory INTEGER NOT NULL CHECK(victory IN (0,1)),
  score INTEGER NOT NULL CHECK(score >= 0),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  ip_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_faction ON game_runs(faction);
CREATE INDEX IF NOT EXISTS idx_created_at ON game_runs(created_at);
CREATE INDEX IF NOT EXISTS idx_ip_hash ON game_runs(ip_hash);
