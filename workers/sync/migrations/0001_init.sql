-- Anonymous sync storage. Keys are hashed (SHA-256) before they reach this table.
CREATE TABLE IF NOT EXISTS sync_records (
  key_hash TEXT PRIMARY KEY,
  snapshot TEXT NOT NULL,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS sync_records_updated_at ON sync_records (updated_at);
