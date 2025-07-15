-- Run this script in your Supabase SQL Editor to align the database schema
-- with the deal submission form requirements

-- Add missing fields to deals table
ALTER TABLE deals 
ADD COLUMN IF NOT EXISTS expected_install_date DATE,
ADD COLUMN IF NOT EXISTS eligibility_criteria TEXT[],
ADD COLUMN IF NOT EXISTS eligibility_details TEXT;

-- Update the priority field to be nullable since we removed it from the form
ALTER TABLE deals 
ALTER COLUMN priority DROP NOT NULL,
ALTER COLUMN priority SET DEFAULT NULL;

-- Add indexes for the new fields
CREATE INDEX IF NOT EXISTS idx_deals_expected_install_date ON deals(expected_install_date);
CREATE INDEX IF NOT EXISTS idx_deals_eligibility_criteria ON deals USING gin(eligibility_criteria);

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

-- Create storage bucket for deal attachments (run this in Supabase dashboard if needed)
-- INSERT INTO storage.buckets (id, name, public) VALUES ('deal-attachments', 'deal-attachments', false);

-- Update comments
COMMENT ON COLUMN deals.expected_install_date IS 'Expected date for solution implementation/installation';
COMMENT ON COLUMN deals.eligibility_criteria IS 'Array of eligibility criteria selected by reseller';
COMMENT ON COLUMN deals.eligibility_details IS 'Additional details explaining eligibility for deal registration';
