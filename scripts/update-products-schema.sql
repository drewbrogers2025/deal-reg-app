-- Update products table to match our application needs
-- This script adds missing columns and updates the structure

-- Add missing columns to products table
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS category TEXT,
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active';

-- Update existing records to have proper status values
UPDATE products SET status = 'active' WHERE is_active = true;
UPDATE products SET status = 'inactive' WHERE is_active = false;

-- Create product_pricing table if it doesn't exist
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

-- Add indexes for better performance
CREATE INDEX IF NOT EXISTS idx_product_pricing_product_id ON product_pricing(product_id);
CREATE INDEX IF NOT EXISTS idx_product_pricing_effective_date ON product_pricing(effective_date);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
CREATE INDEX IF NOT EXISTS idx_products_status ON products(status);
CREATE INDEX IF NOT EXISTS idx_products_sku ON products(sku);

-- Enable RLS on product_pricing table
ALTER TABLE product_pricing ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for product_pricing
CREATE POLICY "Allow read access to product pricing" ON product_pricing
    FOR SELECT USING (true);

CREATE POLICY "Allow admin to manage product pricing" ON product_pricing
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.user_role = 'site_admin'
        )
    );

-- Update RLS policies for products table to allow read access
DROP POLICY IF EXISTS "Allow read access to products" ON products;
CREATE POLICY "Allow read access to products" ON products
    FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow admin to manage products" ON products;
CREATE POLICY "Allow admin to manage products" ON products
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM users 
            WHERE users.id = auth.uid() 
            AND users.user_role = 'site_admin'
        )
    );
