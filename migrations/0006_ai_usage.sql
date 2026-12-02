CREATE TABLE IF NOT EXISTS ai_usage (
  github_id TEXT NOT NULL,
  usage_day TEXT NOT NULL,
  request_count INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (github_id, usage_day)
);
