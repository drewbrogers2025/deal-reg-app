-- Create product_pricing table and insert sample pricing data

-- Create product_pricing table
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

-- Insert sample pricing data
DO $$
DECLARE
    product_record RECORD;
BEGIN
    -- Microsoft 365 E3 Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'MS-365-E3';
    IF FOUND THEN
        INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
        VALUES (product_record.id, 19.70, 17.73, 15.76, 'GBP', CURRENT_DATE);
    END IF;

    -- Microsoft 365 E5 Pricing  
    SELECT id INTO product_record FROM products WHERE sku = 'MS-365-E5';
    IF FOUND THEN
        INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
        VALUES (product_record.id, 32.90, 29.61, 26.32, 'GBP', CURRENT_DATE);
    END IF;

    -- Windows Server 2022 Standard Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'WIN-SRV-2022-STD';
    IF FOUND THEN
        INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
        VALUES (product_record.id, 972.00, 874.80, 777.60, 'GBP', CURRENT_DATE);
    END IF;

END $$;
