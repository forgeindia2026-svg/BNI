-- Phase 8: BNI Media (Posts, Reels, Stories, Likes, Comments, Saved, Direct Messages)

CREATE TABLE media_posts (
    id UUID PRIMARY KEY,
    author_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    post_type VARCHAR(20) NOT NULL, -- POST | REEL
    media_url VARCHAR(500) NOT NULL,
    media_mime_type VARCHAR(100),
    caption VARCHAR(2000),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_media_posts_type_created ON media_posts(post_type, created_at DESC);
CREATE INDEX idx_media_posts_author ON media_posts(author_user_id);

CREATE TABLE media_post_likes (
    id UUID PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES media_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE (post_id, user_id)
);

CREATE TABLE media_post_saves (
    id UUID PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES media_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE (post_id, user_id)
);

CREATE TABLE media_post_comments (
    id UUID PRIMARY KEY,
    post_id UUID NOT NULL REFERENCES media_posts(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_media_comments_post ON media_post_comments(post_id, created_at ASC);

CREATE TABLE media_stories (
    id UUID PRIMARY KEY,
    author_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    media_url VARCHAR(500) NOT NULL,
    media_mime_type VARCHAR(100),
    caption VARCHAR(500),
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_media_stories_expires ON media_stories(expires_at DESC);

CREATE TABLE media_messages (
    id UUID PRIMARY KEY,
    sender_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content VARCHAR(2000) NOT NULL,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_media_messages_pair ON media_messages(sender_user_id, recipient_user_id, created_at ASC);
