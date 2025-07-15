const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabase = createClient(
  'https://zuvfxmayaivzvcnzzive.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1dmZ4bWF5YWl2enZjbnp6aXZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjQxNjg4MywiZXhwIjoyMDY3OTkyODgzfQ.F8jWb4MRYYy4Ytl_54gpwBwV3Iz-iKmt0oidM81S9Lk'
);

async function setupProducts() {
  console.log('Setting up products schema and data...');
  
  // Try to insert a test product to see what columns exist
  console.log('Testing current schema...');

  // Now insert sample products
  const products = [
    {
      sku: 'MS-365-E3',
      name: 'Microsoft 365 E3',
      description: 'Complete productivity suite with advanced security and compliance features',
      manufacturer: 'Microsoft',
      specifications: {
        users: 'per user',
        features: ['Exchange', 'SharePoint', 'Teams', 'OneDrive'],
        storage: '1TB OneDrive'
      },
      category: 'Software',
      status: 'active'
    },
    {
      sku: 'MS-365-E5',
      name: 'Microsoft 365 E5',
      description: 'Premium productivity suite with advanced analytics and voice capabilities',
      manufacturer: 'Microsoft',
      specifications: {
        users: 'per user',
        features: ['All E3 features', 'Power BI Pro', 'Advanced Threat Protection', 'Phone System'],
        storage: 'unlimited'
      },
      category: 'Software',
      status: 'active'
    },
    {
      sku: 'WIN-SRV-2022-STD',
      name: 'Windows Server 2022 Standard',
      description: 'Standard edition of Windows Server 2022 with core server functionality',
      manufacturer: 'Microsoft',
      specifications: {
        cores: '16 core license',
        virtualization: '2 VMs',
        features: ['Active Directory', 'DNS', 'DHCP', 'File Services']
      },
      category: 'Software',
      status: 'active'
    }
  ];

  console.log('Inserting sample products...');
  
  const { data, error } = await supabase
    .from('products')
    .insert(products)
    .select();

  if (error) {
    console.error('Error inserting products:', error);
    return;
  }

  console.log('Products inserted successfully:', data.length);

  // Product pricing table should already exist from our schema

  // Insert pricing data
  const pricing = [
    { sku: 'MS-365-E3', standard_price: 19.70, volume_price: 17.73, deal_reg_price: 15.76 },
    { sku: 'MS-365-E5', standard_price: 32.90, volume_price: 29.61, deal_reg_price: 26.32 },
    { sku: 'WIN-SRV-2022-STD', standard_price: 972.00, volume_price: 874.80, deal_reg_price: 777.60 }
  ];

  for (const price of pricing) {
    const product = data.find(p => p.sku === price.sku);
    if (product) {
      const { error: priceError } = await supabase
        .from('product_pricing')
        .insert({
          product_id: product.id,
          standard_price: price.standard_price,
          volume_price: price.volume_price,
          deal_reg_price: price.deal_reg_price,
          currency: 'GBP',
          effective_date: new Date().toISOString().split('T')[0]
        });

      if (priceError) {
        console.error(`Error inserting pricing for ${price.sku}:`, priceError);
      } else {
        console.log(`Pricing inserted for ${price.sku}`);
      }
    }
  }

  console.log('Setup complete!');
}

setupProducts().catch(console.error);
