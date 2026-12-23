-- Phase 3: Referrals, Status History, and Follow-ups

CREATE TABLE referrals (
    id UUID PRIMARY KEY,
    referral_number VARCHAR(40) NOT NULL UNIQUE,
    chapter_id UUID NOT NULL REFERENCES chapters(id),
    referring_member_id UUID NOT NULL REFERENCES members(id),
    recipient_member_id UUID NOT NULL REFERENCES members(id),
    customer_name VARCHAR(150),
    customer_phone VARCHAR(30),
    customer_email VARCHAR(255),
    requirement VARCHAR(255) NOT NULL,
    description VARCHAR(2000),
    estimated_value NUMERIC(14, 2),
    quoted_value NUMERIC(14, 2),
    preferred_contact_time VARCHAR(100),
    notes VARCHAR(1000),
    status VARCHAR(40) NOT NULL DEFAULT 'NEW',
    public_token_hash VARCHAR(255) NOT NULL UNIQUE,
    customer_consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    customer_submitted_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_referrals_chapter_id ON referrals(chapter_id);
CREATE INDEX idx_referrals_referring_member_id ON referrals(referring_member_id);
CREATE INDEX idx_referrals_recipient_member_id ON referrals(recipient_member_id);
CREATE INDEX idx_referrals_status ON referrals(status);
CREATE INDEX idx_referrals_created_at ON referrals(created_at);

CREATE TABLE referral_status_history (
    id UUID PRIMARY KEY,
    referral_id UUID NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
    old_status VARCHAR(40),
    new_status VARCHAR(40) NOT NULL,
    comment VARCHAR(1000),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_referral_status_history_referral_id ON referral_status_history(referral_id);

CREATE TABLE referral_followups (
    id UUID PRIMARY KEY,
    referral_id UUID NOT NULL REFERENCES referrals(id) ON DELETE CASCADE,
    due_at TIMESTAMP WITH TIME ZONE NOT NULL,
    note VARCHAR(1000) NOT NULL,
    completed_at TIMESTAMP WITH TIME ZONE,
    created_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_referral_followups_referral_id ON referral_followups(referral_id);
