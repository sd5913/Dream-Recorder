ALTER TABLE community_posts ADD COLUMN caption TEXT NOT NULL DEFAULT '';
CREATE INDEX community_comments_by_user ON community_comments(user_id, post_id);
CREATE INDEX community_likes_by_user ON community_likes(user_id, post_id);
