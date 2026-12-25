-- formue V2 Lane 2: Domain Skill Add-on Bot PR Queue
-- Natural-language add-on rules NEVER publish directly to live D1; they queue for human PR review.

CREATE TABLE IF NOT EXISTS addon_pr_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  author_github_id INTEGER NOT NULL,
  author_handle TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('pending_review', 'merged', 'closed')),
  pr_url TEXT,
  payload_json TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_addon_pr_queue_status ON addon_pr_queue(status);
CREATE INDEX IF NOT EXISTS idx_addon_pr_queue_author_status ON addon_pr_queue(author_github_id, status);
