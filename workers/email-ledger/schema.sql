CREATE TABLE IF NOT EXISTS email_requests (
  request_key TEXT PRIMARY KEY,
  account_hash TEXT NOT NULL,
  kind TEXT NOT NULL CHECK (kind IN ('report', 'daily')),
  created_at INTEGER NOT NULL,
  message_id TEXT
);
CREATE INDEX IF NOT EXISTS email_account_window ON email_requests(account_hash, kind, created_at);
CREATE INDEX IF NOT EXISTS email_expiry ON email_requests(created_at);
