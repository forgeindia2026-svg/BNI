-- Phase 5 (Option A): Notifications, Testimonials, and Announcements

CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    reference_id UUID,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_read_at ON notifications(read_at);

CREATE TABLE testimonials (
    id UUID PRIMARY KEY,
    referral_id UUID REFERENCES referrals(id),
    submitted_by_member_id UUID NOT NULL REFERENCES members(id),
    for_member_id UUID NOT NULL REFERENCES members(id),
    content VARCHAR(1500) NOT NULL,
    approval_status VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_testimonials_status ON testimonials(approval_status);

CREATE TABLE announcements (
    id UUID PRIMARY KEY,
    region_id UUID REFERENCES regions(id),
    chapter_id UUID REFERENCES chapters(id),
    title VARCHAR(200) NOT NULL,
    body VARCHAR(2000) NOT NULL,
    published_by UUID NOT NULL REFERENCES users(id),
    published_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE'
);

CREATE INDEX idx_announcements_status ON announcements(status);
