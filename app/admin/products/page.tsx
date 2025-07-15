import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { ProductCatalogManager } from "@/components/admin/product-catalog-manager";

export default async function ProductsPage() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return redirect("/auth/login");
  }

  // Get current user with role check
  const user = await UserService.getCurrentUser();
  
  if (!user || user.user_role !== 'site_admin') {
    return redirect("/unauthorized");
  }

  // Get all products with their pricing information
  const { data: products, error: productsError } = await supabase
    .from('products')
    .select(`
      id,
      sku,
      name,
      description,
      category,
      manufacturer,
      specifications,
      status,
      created_at,
      updated_at,
      pricing:product_pricing(
        id,
        standard_price,
        volume_price,
        deal_reg_price,
        currency,
        effective_date,
        end_date
      )
    `)
    .order('created_at', { ascending: false });

  // Get product categories for filtering
  const { data: categories, error: categoriesError } = await supabase
    .from('products')
    .select('category')
    .not('category', 'is', null);

  const uniqueCategories = categories 
    ? [...new Set(categories.map(p => p.category).filter(Boolean))]
    : [];

  // Get product statistics
  const stats = {
    total: products?.length || 0,
    active: products?.filter(p => p.status === 'active').length || 0,
    inactive: products?.filter(p => p.status === 'inactive').length || 0,
    categories: uniqueCategories.length,
  };

  if (productsError) {
    console.error('Error fetching products:', productsError);
  }

  if (categoriesError) {
    console.error('Error fetching categories:', categoriesError);
  }

  return (
    <DashboardLayout 
      user={user} 
      title="Product Catalog"
      subtitle={`Managing ${stats.total} products across ${stats.categories} categories`}
    >
      <div className="space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border">
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
            <div className="text-sm text-slate-600">Total Products</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-900">{stats.active}</div>
            <div className="text-sm text-green-700">Active</div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <div className="text-2xl font-bold text-gray-900">{stats.inactive}</div>
            <div className="text-sm text-gray-700">Inactive</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-900">{stats.categories}</div>
            <div className="text-sm text-blue-700">Categories</div>
          </div>
        </div>

        {/* Product Catalog Manager */}
        <ProductCatalogManager 
          products={products || []} 
          categories={uniqueCategories}
        />
      </div>
    </DashboardLayout>
  );
}
