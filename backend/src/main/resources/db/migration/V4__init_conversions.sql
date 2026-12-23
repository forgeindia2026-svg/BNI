-- Phase 4: Business Conversions and Verification

CREATE TABLE conversions (
    id UUID PRIMARY KEY,
    referral_id UUID NOT NULL UNIQUE REFERENCES referrals(id),
    submitted_by UUID NOT NULL REFERENCES users(id),
    closed_business_value NUMERIC(14, 2) NOT NULL,
    collected_amount NUMERIC(14, 2),
    conversion_date DATE NOT NULL,
    customer_reference VARCHAR(150),
    notes VARCHAR(1000),
    verification_status VARCHAR(30) NOT NULL DEFAULT 'PENDING_VERIFICATION',
    verified_by UUID REFERENCES users(id),
    verified_at TIMESTAMP WITH TIME ZONE,
    rejection_reason VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_conversions_status ON conversions(verification_status);
CREATE INDEX idx_conversions_date ON conversions(conversion_date);

CREATE TABLE conversion_attachments (
    id UUID PRIMARY KEY,
    conversion_id UUID NOT NULL REFERENCES conversions(id) ON DELETE CASCADE,
    storage_key VARCHAR(500) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    content_type VARCHAR(120),
    uploaded_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);
