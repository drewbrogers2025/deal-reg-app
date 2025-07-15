-- Sample Product Data for Testing
-- This script adds sample products and pricing to test the product catalog

-- Insert sample products
INSERT INTO products (sku, name, description, category, manufacturer, specifications, status) VALUES
('MS-365-E3', 'Microsoft 365 E3', 'Complete productivity suite with advanced security and compliance features', 'Software', 'Microsoft', '{"users": "per user", "features": ["Exchange", "SharePoint", "Teams", "OneDrive"], "storage": "1TB OneDrive"}', 'active'),
('MS-365-E5', 'Microsoft 365 E5', 'Premium productivity suite with advanced analytics and voice capabilities', 'Software', 'Microsoft', '{"users": "per user", "features": ["All E3 features", "Power BI Pro", "Advanced Threat Protection", "Phone System"], "storage": "unlimited"}', 'active'),
('WIN-SRV-2022-STD', 'Windows Server 2022 Standard', 'Standard edition of Windows Server 2022 with core server functionality', 'Software', 'Microsoft', '{"cores": "16 core license", "virtualization": "2 VMs", "features": ["Active Directory", "DNS", "DHCP", "File Services"]}', 'active'),
('WIN-SRV-2022-DC', 'Windows Server 2022 Datacenter', 'Datacenter edition with unlimited virtualization rights', 'Software', 'Microsoft', '{"cores": "16 core license", "virtualization": "unlimited VMs", "features": ["All Standard features", "Storage Spaces Direct", "Shielded VMs"]}', 'active'),
('SQL-SRV-2022-STD', 'SQL Server 2022 Standard', 'Relational database management system for departmental applications', 'Software', 'Microsoft', '{"cores": "per core", "memory": "128GB max", "features": ["Basic Always On", "Basic Columnstore", "R Services"]}', 'active'),
('SQL-SRV-2022-ENT', 'SQL Server 2022 Enterprise', 'Full-featured database platform for mission-critical applications', 'Software', 'Microsoft', '{"cores": "per core", "memory": "unlimited", "features": ["Advanced Always On", "Advanced Analytics", "In-Memory OLTP"]}', 'active'),
('VS-PRO-2022', 'Visual Studio Professional 2022', 'Professional development environment for individual developers', 'Software', 'Microsoft', '{"users": "per user", "platforms": ["Windows", "Mac"], "features": ["IntelliSense", "Debugging", "Git integration"]}', 'active'),
('VS-ENT-2022', 'Visual Studio Enterprise 2022', 'Comprehensive development suite for enterprise teams', 'Software', 'Microsoft', '{"users": "per user", "platforms": ["Windows", "Mac"], "features": ["All Pro features", "Advanced debugging", "Architecture tools", "Testing tools"]}', 'active'),
('AZURE-VM-D4S', 'Azure Virtual Machine D4s v5', 'General purpose virtual machine with 4 vCPUs and 16GB RAM', 'Cloud Services', 'Microsoft', '{"vcpus": 4, "memory": "16GB", "storage": "Premium SSD", "network": "Moderate"}', 'active'),
('AZURE-VM-D8S', 'Azure Virtual Machine D8s v5', 'General purpose virtual machine with 8 vCPUs and 32GB RAM', 'Cloud Services', 'Microsoft', '{"vcpus": 8, "memory": "32GB", "storage": "Premium SSD", "network": "High"}', 'active'),
('OFFICE-2021-PRO', 'Office Professional 2021', 'One-time purchase Office suite for desktop applications', 'Software', 'Microsoft', '{"license": "perpetual", "applications": ["Word", "Excel", "PowerPoint", "Outlook", "Access", "Publisher"], "platforms": ["Windows", "Mac"]}', 'active'),
('TEAMS-PHONE-STD', 'Microsoft Teams Phone Standard', 'Cloud-based phone system integrated with Teams', 'Software', 'Microsoft', '{"users": "per user", "features": ["Calling", "Call transfer", "Voicemail", "Auto attendant"], "integration": "Teams"}', 'active');

-- Insert sample pricing for the products
-- Note: We'll get the product IDs from the inserted products
DO $$
DECLARE
    product_record RECORD;
BEGIN
    -- Microsoft 365 E3 Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'MS-365-E3';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 19.70, 17.73, 15.76, 'GBP', CURRENT_DATE);

    -- Microsoft 365 E5 Pricing  
    SELECT id INTO product_record FROM products WHERE sku = 'MS-365-E5';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 32.90, 29.61, 26.32, 'GBP', CURRENT_DATE);

    -- Windows Server 2022 Standard Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'WIN-SRV-2022-STD';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 972.00, 874.80, 777.60, 'GBP', CURRENT_DATE);

    -- Windows Server 2022 Datacenter Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'WIN-SRV-2022-DC';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 6155.00, 5539.50, 4924.00, 'GBP', CURRENT_DATE);

    -- SQL Server 2022 Standard Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'SQL-SRV-2022-STD';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 3717.00, 3345.30, 2973.60, 'GBP', CURRENT_DATE);

    -- SQL Server 2022 Enterprise Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'SQL-SRV-2022-ENT';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 14068.00, 12661.20, 11254.40, 'GBP', CURRENT_DATE);

    -- Visual Studio Professional 2022 Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'VS-PRO-2022';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 45.00, 40.50, 36.00, 'GBP', CURRENT_DATE);

    -- Visual Studio Enterprise 2022 Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'VS-ENT-2022';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 250.00, 225.00, 200.00, 'GBP', CURRENT_DATE);

    -- Azure VM D4s Pricing (monthly)
    SELECT id INTO product_record FROM products WHERE sku = 'AZURE-VM-D4S';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 140.16, 126.14, 112.13, 'GBP', CURRENT_DATE);

    -- Azure VM D8s Pricing (monthly)
    SELECT id INTO product_record FROM products WHERE sku = 'AZURE-VM-D8S';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 280.32, 252.29, 224.26, 'GBP', CURRENT_DATE);

    -- Office Professional 2021 Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'OFFICE-2021-PRO';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 439.99, 395.99, 351.99, 'GBP', CURRENT_DATE);

    -- Teams Phone Standard Pricing
    SELECT id INTO product_record FROM products WHERE sku = 'TEAMS-PHONE-STD';
    INSERT INTO product_pricing (product_id, standard_price, volume_price, deal_reg_price, currency, effective_date)
    VALUES (product_record.id, 6.00, 5.40, 4.80, 'GBP', CURRENT_DATE);

END $$;
