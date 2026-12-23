-- Phase 2: Regions, Chapters, Admin Assignments, Business Categories, Members, and Membership History

CREATE TABLE regions (
    id UUID PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    code VARCHAR(40) NOT NULL UNIQUE,
    description VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_regions_status ON regions(status);

CREATE TABLE region_admin_assignments (
    id UUID PRIMARY KEY,
    region_id UUID NOT NULL REFERENCES regions(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_region_admin UNIQUE (region_id, user_id)
);

CREATE TABLE chapters (
    id UUID PRIMARY KEY,
    region_id UUID NOT NULL REFERENCES regions(id),
    name VARCHAR(150) NOT NULL,
    code VARCHAR(40) NOT NULL UNIQUE,
    location VARCHAR(255),
    description VARCHAR(500),
    capacity INTEGER NOT NULL DEFAULT 100,
    category_exclusivity_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_chapters_region_id ON chapters(region_id);
CREATE INDEX idx_chapters_status ON chapters(status);

CREATE TABLE chapter_admin_assignments (
    id UUID PRIMARY KEY,
    chapter_id UUID NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_chapter_admin UNIQUE (chapter_id, user_id)
);

CREATE TABLE business_categories (
    id UUID PRIMARY KEY,
    name VARCHAR(120) NOT NULL UNIQUE,
    description VARCHAR(500),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE TABLE members (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL UNIQUE REFERENCES users(id),
    chapter_id UUID NOT NULL REFERENCES chapters(id),
    category_id UUID NOT NULL REFERENCES business_categories(id),
    membership_code VARCHAR(50) NOT NULL UNIQUE,
    business_name VARCHAR(200) NOT NULL,
    business_description VARCHAR(1000),
    website VARCHAR(255),
    address VARCHAR(500),
    service_area VARCHAR(255),
    joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    admin_notes VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_members_chapter_id ON members(chapter_id);
CREATE INDEX idx_members_category_id ON members(category_id);
CREATE INDEX idx_members_status ON members(status);

CREATE TABLE membership_history (
    id UUID PRIMARY KEY,
    member_id UUID NOT NULL REFERENCES members(id) ON DELETE CASCADE,
    old_chapter_id UUID REFERENCES chapters(id),
    new_chapter_id UUID REFERENCES chapters(id),
    old_category_id UUID REFERENCES business_categories(id),
    new_category_id UUID REFERENCES business_categories(id),
    reason VARCHAR(500),
    changed_by UUID REFERENCES users(id),
    changed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_membership_history_member_id ON membership_history(member_id);

-- Seed initial business categories
INSERT INTO business_categories (id, name, description, status) VALUES
    ('22222222-2222-2222-2222-222222222201', 'Tailoring', 'Custom tailoring and apparel services', 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222202', 'Event Management', 'Corporate and social event planning', 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222203', 'Lighting', 'Commercial and residential lighting solutions', 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222204', 'Distance Education', 'Online and distance learning programs', 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222205', 'Statutory Consultancy', 'Compliance, legal, and statutory advisory', 'ACTIVE'),
    ('22222222-2222-2222-2222-222222222206', 'Career Guidance', 'Career counselling and placement advisory', 'ACTIVE');
