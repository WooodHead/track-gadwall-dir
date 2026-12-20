CREATE TABLE IF NOT EXISTS budget_presets (
  id TEXT PRIMARY KEY,
  account_id TEXT NOT NULL,
  label TEXT NOT NULL,
  events_k INTEGER NOT NULL DEFAULT 100,
  replays_k INTEGER NOT NULL DEFAULT 5,
  seats INTEGER NOT NULL DEFAULT 5,
  sites INTEGER NOT NULL DEFAULT 3,
  billing_cycle TEXT NOT NULL DEFAULT 'annual',
  slugs_json TEXT NOT NULL,
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);
CREATE INDEX IF NOT EXISTS idx_presets_account_updated ON budget_presets(account_id, updated_at DESC);
