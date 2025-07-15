-- Migration: Align Deal Submission Schema
-- This migration adds missing fields to support the deal submission form

-- Add missing fields to deals table
ALTER TABLE deals 
ADD COLUMN IF NOT EXISTS expected_install_date DATE,
ADD COLUMN IF NOT EXISTS eligibility_criteria TEXT[],
ADD COLUMN IF NOT EXISTS eligibility_details TEXT;

-- Update the priority field to be nullable since we removed it from the form
ALTER TABLE deals 
ALTER COLUMN priority DROP NOT NULL,
ALTER COLUMN priority SET DEFAULT NULL;

-- Create product_pricing table if it doesn't exist (for our pricing management)
CREATE TABLE IF NOT EXISTS product_pricing (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    standard_price DECIMAL(10,2) NOT NULL,
    volume_price DECIMAL(10,2),
    deal_reg_price DECIMAL(10,2),
    currency TEXT DEFAULT 'GBP',
    effective_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add indexes for the new fields
CREATE INDEX IF NOT EXISTS idx_deals_expected_install_date ON deals(expected_install_date);
CREATE INDEX IF NOT EXISTS idx_deals_eligibility_criteria ON deals USING gin(eligibility_criteria);

-- Add indexes for product_pricing if table was created
CREATE INDEX IF NOT EXISTS idx_product_pricing_product_id ON product_pricing(product_id);
CREATE INDEX IF NOT EXISTS idx_product_pricing_effective_date ON product_pricing(effective_date);

-- Update RLS policies for product_pricing
ALTER TABLE product_pricing ENABLE ROW LEVEL SECURITY;

-- Allow read access to product pricing for all authenticated users
CREATE POLICY IF NOT EXISTS "Allow read access to product pricing" ON product_pricing
    FOR SELECT USING (true);

-- Allow admin to manage product pricing
CREATE POLICY IF NOT EXISTS "Allow admin to manage product pricing" ON product_pricing
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.user_role = 'site_admin'
        )
    );

-- Update deals table RLS policies to handle new fields
-- The existing policies should work, but let's ensure they're compatible

-- Add missing columns to products table for our product management
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

-- Update existing products to have proper status values
UPDATE products SET status = 'active' WHERE is_active = true AND status IS NULL;
UPDATE products SET status = 'inactive' WHERE is_active = false AND status IS NULL;

-- Add indexes for new product fields
CREATE INDEX IF NOT EXISTS idx_products_category_text ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);

-- Ensure deal_attachments table exists and is properly configured for file uploads
-- (This table already exists in the schema, but let's verify the structure)

-- Add a comment to track this migration
COMMENT ON TABLE deals IS 'Updated for deal submission form compatibility - includes expected_install_date, eligibility_criteria, and eligibility_details';

-- Create a function to validate eligibility criteria
CREATE OR REPLACE FUNCTION validate_eligibility_criteria(criteria TEXT[])
RETURNS BOOLEAN AS $$
BEGIN
    -- Check if at least one criterion is provided
    IF criteria IS NULL OR array_length(criteria, 1) IS NULL THEN
        RETURN FALSE;
    END IF;
    
    -- Validate that all criteria are from the allowed list
    IF NOT (criteria <@ ARRAY[
        'Arranged a product demonstration',
        'Incumbent supplier',
        'Tender response', 
        'Submitted as preferred vendor to client'
    ]) THEN
        RETURN FALSE;
    END IF;
    
    RETURN TRUE;
END;
$$ LANGUAGE plpgsql;

-- Add a check constraint for eligibility criteria validation
ALTER TABLE deals 
ADD CONSTRAINT IF NOT EXISTS check_eligibility_criteria 
CHECK (eligibility_criteria IS NULL OR validate_eligibility_criteria(eligibility_criteria));

-- Update the deals table comment
COMMENT ON COLUMN deals.expected_install_date IS 'Expected date for solution implementation/installation';
COMMENT ON COLUMN deals.eligibility_criteria IS 'Array of eligibility criteria selected by reseller';
COMMENT ON COLUMN deals.eligibility_details IS 'Additional details explaining eligibility for deal registration';
