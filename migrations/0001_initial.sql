-- formue V2 Cloudflare D1 Schema (Initial Migration)
-- Privacy-minimized: zero emails, zero IPs, zero third-party avatar URLs.

CREATE TABLE IF NOT EXISTS users (
  github_id INTEGER PRIMARY KEY,
  handle TEXT NOT NULL UNIQUE COLLATE NOCASE,
  gh_created_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  github_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  expires_at INTEGER NOT NULL,
  FOREIGN KEY (github_id) REFERENCES users(github_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_created ON sessions(github_id, created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);

-- Survives self-service account deletion (SHA-256(BAN_PEPPER || github_id))
CREATE TABLE IF NOT EXISTS banned_identities (
  identity_hash TEXT PRIMARY KEY,
  banned_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS kits (
  slug TEXT PRIMARY KEY,
  author_github_id INTEGER,
  author_handle TEXT NOT NULL,
  tier TEXT NOT NULL CHECK (tier IN ('official', 'curated', 'community')),
  status TEXT NOT NULL CHECK (status IN ('published', 'quarantined', 'unpublished')),
  version INTEGER NOT NULL DEFAULT 1,
  name TEXT NOT NULL,
  summary TEXT NOT NULL,
  license TEXT NOT NULL CHECK (license = 'CC0-1.0'),
  forked_from TEXT,
  -- 6 indexed preset enum columns for pigeonhole SQL OKLab ΔE pre-filtering
  sidebar TEXT NOT NULL,
  card TEXT NOT NULL,
  table_preset TEXT NOT NULL,
  control TEXT NOT NULL,
  density TEXT NOT NULL,
  font_pairing TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_kits_status_sidebar ON kits(status, sidebar);
CREATE INDEX IF NOT EXISTS idx_kits_status_card ON kits(status, card);
CREATE INDEX IF NOT EXISTS idx_kits_status_table ON kits(status, table_preset);
CREATE INDEX IF NOT EXISTS idx_kits_author ON kits(author_github_id, status);

CREATE TABLE IF NOT EXISTS kit_reports (
  kit_slug TEXT NOT NULL,
  reporter_github_id INTEGER NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('impersonation', 'spam', 'broken_contrast', 'inappropriate')),
  created_at INTEGER NOT NULL,
  PRIMARY KEY (kit_slug, reporter_github_id),
  FOREIGN KEY (kit_slug) REFERENCES kits(slug) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS rate_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  github_id INTEGER NOT NULL,
  action TEXT NOT NULL CHECK (action IN ('publish', 'edit', 'report')),
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_rate_events_user_action_time ON rate_events(github_id, action, created_at);
