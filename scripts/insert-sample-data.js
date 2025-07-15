const { createClient } = require('@supabase/supabase-js');

// Initialize Supabase client
const supabase = createClient(
  'https://zuvfxmayaivzvcnzzive.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp1dmZ4bWF5YWl2enZjbnp6aXZlIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1MjQxNjg4MywiZXhwIjoyMDY3OTkyODgzfQ.F8jWb4MRYYy4Ytl_54gpwBwV3Iz-iKmt0oidM81S9Lk'
);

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
  },
  {
    sku: 'WIN-SRV-2022-DC',
    name: 'Windows Server 2022 Datacenter',
    description: 'Datacenter edition with unlimited virtualization rights',
    manufacturer: 'Microsoft',
    specifications: {
      cores: '16 core license',
      virtualization: 'unlimited VMs',
      features: ['All Standard features', 'Storage Spaces Direct', 'Shielded VMs']
    },
    category: 'Software',
    status: 'active'
  },
  {
    sku: 'SQL-SRV-2022-STD',
    name: 'SQL Server 2022 Standard',
    description: 'Relational database management system for departmental applications',
    manufacturer: 'Microsoft',
    specifications: {
      cores: 'per core',
      memory: '128GB max',
      features: ['Basic Always On', 'Basic Columnstore', 'R Services']
    },
    category: 'Software',
    status: 'active'
  },
  {
    sku: 'SQL-SRV-2022-ENT',
    name: 'SQL Server 2022 Enterprise',
    description: 'Full-featured database platform for mission-critical applications',
    manufacturer: 'Microsoft',
    specifications: {
      cores: 'per core',
      memory: 'unlimited',
      features: ['Advanced Always On', 'Advanced Analytics', 'In-Memory OLTP']
    },
    category: 'Software',
    status: 'active'
  }
];

async function insertProducts() {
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
  
  // Now insert pricing for each product
  const pricing = [
    { sku: 'MS-365-E3', standard_price: 19.70, volume_price: 17.73, deal_reg_price: 15.76 },
    { sku: 'MS-365-E5', standard_price: 32.90, volume_price: 29.61, deal_reg_price: 26.32 },
    { sku: 'WIN-SRV-2022-STD', standard_price: 972.00, volume_price: 874.80, deal_reg_price: 777.60 },
    { sku: 'WIN-SRV-2022-DC', standard_price: 6155.00, volume_price: 5539.50, deal_reg_price: 4924.00 },
    { sku: 'SQL-SRV-2022-STD', standard_price: 3717.00, volume_price: 3345.30, deal_reg_price: 2973.60 },
    { sku: 'SQL-SRV-2022-ENT', standard_price: 14068.00, volume_price: 12661.20, deal_reg_price: 11254.40 }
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

  console.log('Sample data insertion complete!');
}

insertProducts().catch(console.error);
