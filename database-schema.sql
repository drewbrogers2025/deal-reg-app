-- Deal Registration App - Complete Database Schema
-- Comprehensive schema designed to avoid future migrations

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm"; -- For fuzzy text matching in conflict detection

-- =============================================
-- ENUMS AND TYPES
-- =============================================

-- User roles with clear hierarchy
CREATE TYPE user_role AS ENUM ('site_admin', 'staff', 'reseller');

-- User status for approval workflow
CREATE TYPE user_status AS ENUM ('pending', 'approved', 'rejected', 'suspended');

-- Deal status throughout lifecycle
CREATE TYPE deal_status AS ENUM (
    'draft', 'submitted', 'under_review', 'approved', 
    'rejected', 'conflict_detected', 'conflict_resolved'
);

-- Deal priority levels
CREATE TYPE deal_priority AS ENUM ('low', 'medium', 'high', 'urgent');

-- Pricing tier types
CREATE TYPE pricing_tier AS ENUM ('standard', 'volume', 'deal_registration');

-- Conflict resolution outcomes
CREATE TYPE conflict_resolution AS ENUM (
    'pending', 'winner_selected', 'flat_pricing_applied', 
    'both_approved', 'both_rejected'
);

-- Notification types
CREATE TYPE notification_type AS ENUM (
    'deal_submitted', 'deal_approved', 'deal_rejected', 
    'conflict_detected', 'conflict_resolved', 'user_approved',
    'high_value_alert', 'overdue_review'
);

-- Attachment categories
CREATE TYPE attachment_category AS ENUM (
    'proof_of_eligibility', 'tender_documents', 'quotes', 
    'technical_specs', 'other'
);

-- =============================================
-- CORE USER TABLES
-- =============================================

-- Main users table (extends Supabase auth.users)
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    user_role user_role NOT NULL DEFAULT 'reseller',
    status user_status NOT NULL DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    last_login TIMESTAMPTZ,
    
    -- Audit fields
    created_by UUID REFERENCES users(id),
    updated_by UUID REFERENCES users(id)
);

-- Detailed user profiles
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    
    -- Personal information
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    phone TEXT,
    job_title TEXT,
    
    -- Company information
    company_name TEXT NOT NULL,
    company_address TEXT,
    company_postcode TEXT,
    company_country TEXT DEFAULT 'UK',
    company_website TEXT,
    company_registration_number TEXT,
    
    -- Reseller specific fields
    partner_level TEXT, -- Bronze, Silver, Gold, Platinum
    certifications TEXT[], -- Array of certification names
    specializations TEXT[], -- Array of specialization areas
    annual_revenue_band TEXT, -- Revenue bracket for qualification
    
    -- Staff specific fields
    department TEXT,
    manager_id UUID REFERENCES users(id),
    
    -- Approval workflow
    approval_notes TEXT,
    approved_at TIMESTAMPTZ,
    approved_by UUID REFERENCES users(id),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- PRODUCT CATALOG TABLES
-- =============================================

-- Product categories
CREATE TABLE product_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL UNIQUE,
    description TEXT,
    parent_category_id UUID REFERENCES product_categories(id),
    sort_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products catalog
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sku TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    category_id UUID REFERENCES product_categories(id),
    
    -- Product details
    manufacturer TEXT,
    model_number TEXT,
    specifications JSONB, -- Flexible product specs
    
    -- Pricing and availability
    list_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    currency TEXT DEFAULT 'GBP',
    is_active BOOLEAN DEFAULT true,
    requires_approval BOOLEAN DEFAULT false,
    
    -- Volume thresholds for pricing
    volume_threshold_1 INTEGER DEFAULT 10,
    volume_threshold_2 INTEGER DEFAULT 50,
    volume_threshold_3 INTEGER DEFAULT 100,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pricing tiers for different customer types
CREATE TABLE pricing_tiers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    tier_type pricing_tier NOT NULL,
    
    -- Pricing rules
    base_discount_percent DECIMAL(5,2) DEFAULT 0,
    volume_discount_1 DECIMAL(5,2) DEFAULT 0, -- Additional discount at threshold 1
    volume_discount_2 DECIMAL(5,2) DEFAULT 0, -- Additional discount at threshold 2
    volume_discount_3 DECIMAL(5,2) DEFAULT 0, -- Additional discount at threshold 3
    
    -- Special conditions
    min_quantity INTEGER DEFAULT 1,
    max_quantity INTEGER,
    requires_approval BOOLEAN DEFAULT false,
    
    effective_from TIMESTAMPTZ DEFAULT NOW(),
    effective_until TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT true,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(product_id, tier_type)
);

-- =============================================
-- DEAL MANAGEMENT TABLES
-- =============================================

-- Main deals table
CREATE TABLE deals (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_number TEXT NOT NULL UNIQUE, -- Auto-generated: DR-2024-001
    
    -- Deal ownership
    reseller_id UUID NOT NULL REFERENCES users(id),
    assigned_reviewer_id UUID REFERENCES users(id),
    submitted_by_id UUID NOT NULL REFERENCES users(id), -- Could be staff proxy
    
    -- Deal information
    deal_name TEXT NOT NULL,
    description TEXT,
    estimated_value DECIMAL(12,2),
    currency TEXT DEFAULT 'GBP',
    expected_close_date DATE,
    
    -- End customer information (CRITICAL for conflict detection)
    end_customer_company TEXT NOT NULL,
    end_customer_contact_name TEXT,
    end_customer_email TEXT,
    end_customer_phone TEXT,
    end_customer_address TEXT NOT NULL,
    end_customer_postcode TEXT NOT NULL, -- Key field for conflict detection
    end_customer_country TEXT DEFAULT 'UK',
    
    -- Project details
    project_name TEXT,
    project_description TEXT,
    project_timeline TEXT,
    
    -- Competitive intelligence
    competitors TEXT[], -- Array of competitor names
    current_solution TEXT,
    decision_factors TEXT[],
    
    -- Deal classification
    is_government_tender BOOLEAN DEFAULT false,
    is_open_procurement BOOLEAN DEFAULT false,
    tender_reference TEXT,
    
    -- Status and workflow
    status deal_status DEFAULT 'draft',
    priority deal_priority DEFAULT 'medium',
    
    -- Approval workflow
    submitted_at TIMESTAMPTZ,
    reviewed_at TIMESTAMPTZ,
    approved_at TIMESTAMPTZ,
    approved_by UUID REFERENCES users(id),
    rejection_reason TEXT,
    
    -- Conflict detection
    has_conflicts BOOLEAN DEFAULT false,
    conflict_check_performed_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Products within deals
CREATE TABLE deal_products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    
    -- Quantity and pricing
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(12,2) NOT NULL,
    
    -- Applied pricing
    pricing_tier pricing_tier NOT NULL,
    discount_percent DECIMAL(5,2) DEFAULT 0,
    
    -- Override information
    is_override BOOLEAN DEFAULT false,
    override_reason TEXT,
    override_approved_by UUID REFERENCES users(id),
    override_approved_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    UNIQUE(deal_id, product_id)
);

-- Deal attachments
CREATE TABLE deal_attachments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
    
    -- File information
    filename TEXT NOT NULL,
    original_filename TEXT NOT NULL,
    file_size INTEGER NOT NULL,
    mime_type TEXT NOT NULL,
    storage_path TEXT NOT NULL, -- Supabase storage path
    
    -- Categorization
    category attachment_category NOT NULL,
    description TEXT,
    
    -- Upload information
    uploaded_by UUID NOT NULL REFERENCES users(id),
    uploaded_at TIMESTAMPTZ DEFAULT NOW(),
    
    -- Validation
    is_validated BOOLEAN DEFAULT false,
    validated_by UUID REFERENCES users(id),
    validated_at TIMESTAMPTZ
);

-- =============================================
-- CONFLICT DETECTION & RESOLUTION
-- =============================================

-- Deal conflicts
CREATE TABLE deal_conflicts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Conflicting deals
    primary_deal_id UUID NOT NULL REFERENCES deals(id),
    conflicting_deal_id UUID NOT NULL REFERENCES deals(id),
    
    -- Conflict details
    conflict_type TEXT NOT NULL, -- 'same_customer', 'overlapping_project', etc.
    confidence_score DECIMAL(3,2), -- 0.00 to 1.00
    match_criteria JSONB, -- Details of what matched
    
    -- Resolution
    resolution_status conflict_resolution DEFAULT 'pending',
    resolution_notes TEXT,
    resolved_by UUID REFERENCES users(id),
    resolved_at TIMESTAMPTZ,
    
    -- Winner selection (if applicable)
    winning_deal_id UUID REFERENCES deals(id),
    
    created_at TIMESTAMPTZ DEFAULT NOW(),
    
    CHECK (primary_deal_id != conflicting_deal_id),
    UNIQUE(primary_deal_id, conflicting_deal_id)
);

-- Pricing overrides
CREATE TABLE pricing_overrides (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    deal_id UUID NOT NULL REFERENCES deals(id),
    product_id UUID REFERENCES products(id), -- NULL for deal-level override
    
    -- Override details
    original_price DECIMAL(10,2) NOT NULL,
    override_price DECIMAL(10,2) NOT NULL,
    discount_percent DECIMAL(5,2),
    
    -- Justification
    reason TEXT NOT NULL,
    business_justification TEXT NOT NULL,
    
    -- Approval
    requested_by UUID NOT NULL REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMPTZ,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- AUDIT AND NOTIFICATIONS
-- =============================================

-- Comprehensive audit log
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- What happened
    table_name TEXT NOT NULL,
    record_id UUID NOT NULL,
    action TEXT NOT NULL, -- INSERT, UPDATE, DELETE
    old_values JSONB,
    new_values JSONB,
    
    -- Who and when
    user_id UUID REFERENCES users(id),
    user_email TEXT,
    ip_address INET,
    user_agent TEXT,
    
    -- Context
    session_id TEXT,
    request_id TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notifications system
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Recipient
    user_id UUID NOT NULL REFERENCES users(id),
    
    -- Notification content
    type notification_type NOT NULL,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    
    -- Related records
    deal_id UUID REFERENCES deals(id),
    conflict_id UUID REFERENCES deal_conflicts(id),
    
    -- Delivery
    is_read BOOLEAN DEFAULT false,
    read_at TIMESTAMPTZ,
    
    -- Email delivery
    email_sent BOOLEAN DEFAULT false,
    email_sent_at TIMESTAMPTZ,
    email_error TEXT,
    
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =============================================
-- INDEXES FOR PERFORMANCE
-- =============================================

-- User indexes
CREATE INDEX idx_users_role_status ON users(user_role, status);
CREATE INDEX idx_users_email ON users(email);

-- Deal indexes for dashboard queries
CREATE INDEX idx_deals_status ON deals(status);
CREATE INDEX idx_deals_reseller ON deals(reseller_id);
CREATE INDEX idx_deals_reviewer ON deals(assigned_reviewer_id);
CREATE INDEX idx_deals_submitted_at ON deals(submitted_at);

-- Critical index for conflict detection
CREATE INDEX idx_deals_postcode ON deals(end_customer_postcode);
CREATE INDEX idx_deals_customer_company ON deals(end_customer_company);

-- Fuzzy matching index for company names
CREATE INDEX idx_deals_company_trgm ON deals USING gin(end_customer_company gin_trgm_ops);

-- Product and pricing indexes
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_sku ON products(sku);
CREATE INDEX idx_pricing_tiers_product ON pricing_tiers(product_id, tier_type);

-- Audit and notification indexes
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_user_created ON audit_logs(user_id, created_at);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read, created_at);

-- =============================================
-- TRIGGERS FOR AUTOMATION
-- =============================================

-- Update timestamps automatically
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_profiles_updated_at BEFORE UPDATE ON user_profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_deals_updated_at BEFORE UPDATE ON deals
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Auto-generate deal numbers
CREATE OR REPLACE FUNCTION generate_deal_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.deal_number IS NULL THEN
        NEW.deal_number := 'DR-' || EXTRACT(YEAR FROM NOW()) || '-' || 
                          LPAD(NEXTVAL('deal_number_seq')::TEXT, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create sequence for deal numbers
CREATE SEQUENCE deal_number_seq START 1;

CREATE TRIGGER generate_deal_number_trigger BEFORE INSERT ON deals
    FOR EACH ROW EXECUTE FUNCTION generate_deal_number();

-- =============================================
-- ROW LEVEL SECURITY POLICIES
-- =============================================

-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE deals ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE deal_conflicts ENABLE ROW LEVEL SECURITY;
ALTER TABLE pricing_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user role
CREATE OR REPLACE FUNCTION get_user_role()
RETURNS user_role AS $$
BEGIN
    RETURN (SELECT user_role FROM users WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function to check if user is admin or staff
CREATE OR REPLACE FUNCTION is_admin_or_staff()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN get_user_role() IN ('site_admin', 'staff');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- =============================================
-- USERS TABLE POLICIES
-- =============================================

-- Users can view their own record, admins can view all
CREATE POLICY "Users can view own record" ON users
    FOR SELECT USING (auth.uid() = id OR is_admin_or_staff());

-- Only admins can insert new users (staff creation)
CREATE POLICY "Admins can create users" ON users
    FOR INSERT WITH CHECK (get_user_role() = 'site_admin');

-- Users can update their own basic info, admins can update all
CREATE POLICY "Users can update own record" ON users
    FOR UPDATE USING (
        auth.uid() = id OR
        (get_user_role() = 'site_admin') OR
        (get_user_role() = 'staff' AND user_role = 'reseller')
    );

-- =============================================
-- USER PROFILES POLICIES
-- =============================================

-- Users can view their own profile, staff/admin can view reseller profiles
CREATE POLICY "View user profiles" ON user_profiles
    FOR SELECT USING (
        user_id = auth.uid() OR
        is_admin_or_staff()
    );

-- Users can update their own profile, staff can update reseller profiles
CREATE POLICY "Update user profiles" ON user_profiles
    FOR UPDATE USING (
        user_id = auth.uid() OR
        (get_user_role() = 'site_admin') OR
        (get_user_role() = 'staff' AND
         (SELECT user_role FROM users WHERE id = user_id) = 'reseller')
    );

-- Users can insert their own profile
CREATE POLICY "Insert user profiles" ON user_profiles
    FOR INSERT WITH CHECK (user_id = auth.uid());

-- =============================================
-- PRODUCT CATALOG POLICIES
-- =============================================

-- Everyone can view active products
CREATE POLICY "View products" ON products
    FOR SELECT USING (is_active = true OR is_admin_or_staff());

CREATE POLICY "View product categories" ON product_categories
    FOR SELECT USING (is_active = true OR is_admin_or_staff());

CREATE POLICY "View pricing tiers" ON pricing_tiers
    FOR SELECT USING (is_active = true OR is_admin_or_staff());

-- Only admins can modify products
CREATE POLICY "Admins manage products" ON products
    FOR ALL USING (get_user_role() = 'site_admin');

CREATE POLICY "Admins manage categories" ON product_categories
    FOR ALL USING (get_user_role() = 'site_admin');

CREATE POLICY "Admins manage pricing" ON pricing_tiers
    FOR ALL USING (get_user_role() = 'site_admin');

-- =============================================
-- DEALS POLICIES
-- =============================================

-- Resellers can view their own deals, staff/admin can view assigned or all deals
CREATE POLICY "View deals" ON deals
    FOR SELECT USING (
        (get_user_role() = 'reseller' AND reseller_id = auth.uid()) OR
        (get_user_role() = 'staff' AND (assigned_reviewer_id = auth.uid() OR reseller_id = auth.uid())) OR
        (get_user_role() = 'site_admin')
    );

-- Resellers can create deals, staff can create proxy deals
CREATE POLICY "Create deals" ON deals
    FOR INSERT WITH CHECK (
        (get_user_role() = 'reseller' AND reseller_id = auth.uid() AND submitted_by_id = auth.uid()) OR
        (get_user_role() IN ('staff', 'site_admin'))
    );

-- Deal owners and reviewers can update deals
CREATE POLICY "Update deals" ON deals
    FOR UPDATE USING (
        (get_user_role() = 'reseller' AND reseller_id = auth.uid() AND status = 'draft') OR
        (get_user_role() IN ('staff', 'site_admin') AND assigned_reviewer_id = auth.uid()) OR
        (get_user_role() = 'site_admin')
    );

-- =============================================
-- DEAL PRODUCTS POLICIES
-- =============================================

-- Follow deal visibility rules
CREATE POLICY "View deal products" ON deal_products
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM deals d WHERE d.id = deal_id AND (
                (get_user_role() = 'reseller' AND d.reseller_id = auth.uid()) OR
                (get_user_role() = 'staff' AND d.assigned_reviewer_id = auth.uid()) OR
                (get_user_role() = 'site_admin')
            )
        )
    );

-- Deal owners and reviewers can manage deal products
CREATE POLICY "Manage deal products" ON deal_products
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM deals d WHERE d.id = deal_id AND (
                (get_user_role() = 'reseller' AND d.reseller_id = auth.uid() AND d.status = 'draft') OR
                (get_user_role() IN ('staff', 'site_admin') AND d.assigned_reviewer_id = auth.uid()) OR
                (get_user_role() = 'site_admin')
            )
        )
    );

-- =============================================
-- ATTACHMENTS POLICIES
-- =============================================

-- Follow deal visibility rules
CREATE POLICY "View deal attachments" ON deal_attachments
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM deals d WHERE d.id = deal_id AND (
                (get_user_role() = 'reseller' AND d.reseller_id = auth.uid()) OR
                (get_user_role() = 'staff' AND d.assigned_reviewer_id = auth.uid()) OR
                (get_user_role() = 'site_admin')
            )
        )
    );

-- Deal participants can upload attachments
CREATE POLICY "Upload attachments" ON deal_attachments
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM deals d WHERE d.id = deal_id AND (
                (get_user_role() = 'reseller' AND d.reseller_id = auth.uid()) OR
                (get_user_role() IN ('staff', 'site_admin'))
            )
        )
    );

-- =============================================
-- CONFLICTS AND OVERRIDES POLICIES
-- =============================================

-- Staff and admin can view conflicts
CREATE POLICY "View conflicts" ON deal_conflicts
    FOR SELECT USING (is_admin_or_staff());

-- Staff and admin can manage conflicts
CREATE POLICY "Manage conflicts" ON deal_conflicts
    FOR ALL USING (is_admin_or_staff());

-- Staff and admin can view/manage pricing overrides
CREATE POLICY "View pricing overrides" ON pricing_overrides
    FOR SELECT USING (is_admin_or_staff());

CREATE POLICY "Manage pricing overrides" ON pricing_overrides
    FOR ALL USING (is_admin_or_staff());

-- =============================================
-- AUDIT AND NOTIFICATIONS POLICIES
-- =============================================

-- Admins can view all audit logs, staff can view deal-related logs
CREATE POLICY "View audit logs" ON audit_logs
    FOR SELECT USING (
        get_user_role() = 'site_admin' OR
        (get_user_role() = 'staff' AND table_name IN ('deals', 'deal_products', 'deal_attachments'))
    );

-- System can insert audit logs (no user restrictions)
CREATE POLICY "Insert audit logs" ON audit_logs
    FOR INSERT WITH CHECK (true);

-- Users can view their own notifications
CREATE POLICY "View notifications" ON notifications
    FOR SELECT USING (user_id = auth.uid());

-- Users can update their own notifications (mark as read)
CREATE POLICY "Update notifications" ON notifications
    FOR UPDATE USING (user_id = auth.uid());

-- System can insert notifications
CREATE POLICY "Insert notifications" ON notifications
    FOR INSERT WITH CHECK (true);

-- =============================================
-- SAMPLE DATA FOR TESTING
-- =============================================

-- Insert sample product categories
INSERT INTO product_categories (name, description) VALUES
('Software', 'Software products and licenses'),
('Hardware', 'Physical hardware products'),
('Services', 'Professional and support services'),
('Cloud', 'Cloud-based solutions and subscriptions');

-- Insert sample products
INSERT INTO products (sku, name, description, category_id, list_price, cost_price) VALUES
('SW-001', 'Enterprise CRM License', 'Full enterprise CRM solution',
 (SELECT id FROM product_categories WHERE name = 'Software'), 5000.00, 2500.00),
('HW-001', 'Enterprise Server', 'High-performance enterprise server',
 (SELECT id FROM product_categories WHERE name = 'Hardware'), 15000.00, 8000.00),
('SV-001', 'Implementation Service', 'Professional implementation service',
 (SELECT id FROM product_categories WHERE name = 'Services'), 1000.00, 600.00);

-- Insert pricing tiers for products
INSERT INTO pricing_tiers (product_id, tier_type, base_discount_percent, volume_discount_1, volume_discount_2, volume_discount_3) VALUES
-- Software pricing
((SELECT id FROM products WHERE sku = 'SW-001'), 'standard', 0, 5, 10, 15),
((SELECT id FROM products WHERE sku = 'SW-001'), 'volume', 10, 15, 20, 25),
((SELECT id FROM products WHERE sku = 'SW-001'), 'deal_registration', 20, 25, 30, 35),
-- Hardware pricing
((SELECT id FROM products WHERE sku = 'HW-001'), 'standard', 0, 3, 7, 12),
((SELECT id FROM products WHERE sku = 'HW-001'), 'volume', 8, 12, 16, 20),
((SELECT id FROM products WHERE sku = 'HW-001'), 'deal_registration', 15, 18, 22, 28),
-- Services pricing
((SELECT id FROM products WHERE sku = 'SV-001'), 'standard', 0, 5, 10, 15),
((SELECT id FROM products WHERE sku = 'SV-001'), 'volume', 10, 15, 20, 25),
((SELECT id FROM products WHERE sku = 'SV-001'), 'deal_registration', 20, 25, 30, 35);
