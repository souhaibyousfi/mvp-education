CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  name TEXT,
  password_hash TEXT,
  provider TEXT NOT NULL DEFAULT 'credentials',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS student_codes (
  id TEXT PRIMARY KEY,
  user_email TEXT NOT NULL UNIQUE,
  code_hash TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS access_grants (
  user_id TEXT PRIMARY KEY,
  code_id TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  grant_expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS code_attempts (
  user_id TEXT PRIMARY KEY,
  failed_count INTEGER NOT NULL DEFAULT 0,
  lock_until TEXT,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_access_grants_expiry
ON access_grants (grant_expires_at);
