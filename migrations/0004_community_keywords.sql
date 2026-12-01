ALTER TABLE community_posts ADD COLUMN show_keywords INTEGER CHECK (show_keywords IN (0, 1));
