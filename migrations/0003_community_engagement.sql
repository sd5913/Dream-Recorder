ALTER TABLE community_posts ADD COLUMN show_text INTEGER NOT NULL DEFAULT 1 CHECK (show_text IN (0,1));

CREATE TABLE community_likes (
  post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  PRIMARY KEY(post_id,user_id)
);

CREATE TABLE community_comments (
  id TEXT PRIMARY KEY,
  post_id TEXT NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  body TEXT NOT NULL,
  dream_reply INTEGER NOT NULL DEFAULT 0 CHECK (dream_reply IN (0,1)),
  created_at INTEGER NOT NULL
);
CREATE INDEX community_comments_by_post ON community_comments(post_id,created_at DESC,id DESC);
