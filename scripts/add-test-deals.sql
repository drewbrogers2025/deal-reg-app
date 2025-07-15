-- Script to add test deals for dashboard metrics verification
-- Run this in Supabase SQL Editor to add sample deals

-- First, let's get some user IDs to use for test deals
-- You'll need to replace these with actual user IDs from your users table

-- Add some test deals with different statuses
INSERT INTO deals (
    reseller_id,
    submitted_by_id,
    deal_name,
    description,
    estimated_value,
    currency,
    expected_close_date,
    expected_install_date,
    end_customer_company,
    end_customer_contact_name,
    end_customer_email,
    end_customer_address,
    end_customer_postcode,
    end_customer_country,
    project_name,
    project_description,
    eligibility_criteria,
    eligibility_details,
    status,
    submitted_at,
    priority
) VALUES 
-- Deal 1: Submitted deal
(
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    'TechCorp Microsoft 365 Migration',
    'Complete migration from Google Workspace to Microsoft 365 for 500 users',
    125000.00,
    'GBP',
    '2024-03-15',
    '2024-04-01',
    'TechCorp Solutions Ltd',
    'Sarah Johnson',
    'sarah.johnson@techcorp.co.uk',
    '123 Business Park, Technology Drive',
    'M1 4AA',
    'UK',
    'Digital Transformation Initiative',
    'Modernizing collaboration tools and improving security posture',
    ARRAY['Arranged a product demonstration', 'Incumbent supplier'],
    'We have been their IT partner for 3 years and conducted a comprehensive demo of Microsoft 365 features',
    'submitted',
    NOW() - INTERVAL '2 days',
    NULL
),
-- Deal 2: Under review
(
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    'DataSoft Azure Infrastructure',
    'Azure cloud migration for enterprise data platform',
    250000.00,
    'GBP',
    '2024-04-20',
    '2024-05-15',
    'DataSoft Analytics',
    'Michael Chen',
    'michael.chen@datasoft.com',
    '456 Innovation Centre, Data Street',
    'B2 5BB',
    'UK',
    'Cloud Migration Project',
    'Moving on-premises data warehouse to Azure with enhanced analytics capabilities',
    ARRAY['Tender response', 'Submitted as preferred vendor to client'],
    'Responded to formal RFP and selected as preferred vendor based on technical expertise',
    'under_review',
    NOW() - INTERVAL '5 days',
    NULL
),
-- Deal 3: Approved deal
(
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    'GovTech Security Upgrade',
    'Government department security infrastructure upgrade',
    180000.00,
    'GBP',
    '2024-02-28',
    '2024-03-20',
    'Department of Digital Services',
    'James Wilson',
    'james.wilson@gov.uk',
    '789 Government Buildings, Whitehall',
    'SW1A 1AA',
    'UK',
    'Cybersecurity Enhancement Program',
    'Upgrading security infrastructure to meet new government standards',
    ARRAY['Tender response'],
    'Won competitive government tender for security infrastructure upgrade',
    'approved',
    NOW() - INTERVAL '10 days',
    NULL
),
-- Deal 4: Another submitted deal (older)
(
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    'FinanceFirst CRM Implementation',
    'Dynamics 365 CRM implementation for financial services',
    95000.00,
    'GBP',
    '2024-05-10',
    '2024-06-01',
    'FinanceFirst Banking',
    'Emma Thompson',
    'emma.thompson@financefirst.co.uk',
    '321 Financial District, Money Lane',
    'EC2A 3CC',
    'UK',
    'Customer Relationship Management Upgrade',
    'Implementing Dynamics 365 to improve customer service and sales processes',
    ARRAY['Arranged a product demonstration', 'Incumbent supplier'],
    'Long-standing client relationship with successful demo of Dynamics 365 capabilities',
    'submitted',
    NOW() - INTERVAL '8 days',
    NULL
),
-- Deal 5: Recent approved deal (for "approved today" metric)
(
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    (SELECT id FROM users WHERE user_role = 'reseller' LIMIT 1),
    'EduTech Learning Platform',
    'Microsoft Teams for Education deployment',
    75000.00,
    'GBP',
    '2024-03-01',
    '2024-03-15',
    'EduTech University',
    'Dr. Robert Smith',
    'robert.smith@edutech.ac.uk',
    '555 Education Campus, Learning Avenue',
    'OX1 2BB',
    'UK',
    'Remote Learning Enhancement',
    'Deploying Teams for Education to support hybrid learning model',
    ARRAY['Submitted as preferred vendor to client'],
    'Selected as preferred vendor after evaluation of multiple education technology solutions',
    'approved',
    CURRENT_DATE,
    NULL
);

-- Add some products to these deals
-- We'll add products to the first few deals

-- Get product IDs for common Microsoft products
DO $$
DECLARE
    deal1_id UUID;
    deal2_id UUID;
    deal3_id UUID;
    product1_id UUID;
    product2_id UUID;
    product3_id UUID;
BEGIN
    -- Get deal IDs
    SELECT id INTO deal1_id FROM deals WHERE deal_name = 'TechCorp Microsoft 365 Migration';
    SELECT id INTO deal2_id FROM deals WHERE deal_name = 'DataSoft Azure Infrastructure';
    SELECT id INTO deal3_id FROM deals WHERE deal_name = 'GovTech Security Upgrade';
    
    -- Get some product IDs
    SELECT id INTO product1_id FROM products WHERE sku LIKE 'MS-%' LIMIT 1;
    SELECT id INTO product2_id FROM products WHERE sku LIKE 'MS-%' OFFSET 1 LIMIT 1;
    SELECT id INTO product3_id FROM products WHERE sku LIKE 'MS-%' OFFSET 2 LIMIT 1;
    
    -- Add products to Deal 1
    IF deal1_id IS NOT NULL AND product1_id IS NOT NULL THEN
        INSERT INTO deal_products (deal_id, product_id, quantity, unit_price, total_price, pricing_tier, discount_percent)
        VALUES 
        (deal1_id, product1_id, 500, 8.00, 4000.00, 'volume', 15.0),
        (deal1_id, product2_id, 100, 12.00, 1200.00, 'standard', 0.0);
    END IF;
    
    -- Add products to Deal 2
    IF deal2_id IS NOT NULL AND product2_id IS NOT NULL THEN
        INSERT INTO deal_products (deal_id, product_id, quantity, unit_price, total_price, pricing_tier, discount_percent)
        VALUES 
        (deal2_id, product2_id, 200, 15.00, 3000.00, 'volume', 20.0),
        (deal2_id, product3_id, 50, 25.00, 1250.00, 'standard', 0.0);
    END IF;
    
    -- Add products to Deal 3
    IF deal3_id IS NOT NULL AND product3_id IS NOT NULL THEN
        INSERT INTO deal_products (deal_id, product_id, quantity, unit_price, total_price, pricing_tier, discount_percent)
        VALUES 
        (deal3_id, product3_id, 300, 20.00, 6000.00, 'deal_registration', 25.0);
    END IF;
END $$;

-- Verify the test data was created
SELECT 
    'Test Deals Created' as summary,
    COUNT(*) as total_deals,
    COUNT(CASE WHEN status = 'submitted' THEN 1 END) as submitted_deals,
    COUNT(CASE WHEN status = 'under_review' THEN 1 END) as under_review_deals,
    COUNT(CASE WHEN status = 'approved' THEN 1 END) as approved_deals,
    SUM(estimated_value) as total_value
FROM deals 
WHERE deal_name IN (
    'TechCorp Microsoft 365 Migration',
    'DataSoft Azure Infrastructure', 
    'GovTech Security Upgrade',
    'FinanceFirst CRM Implementation',
    'EduTech Learning Platform'
);
