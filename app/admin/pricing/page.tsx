import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PricingManager } from "@/components/admin/pricing-manager";

export default async function PricingPage() {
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

  // Get all products with their current pricing
  const { data: productsWithPricing, error: productsError } = await supabase
    .from('products')
    .select(`
      id,
      sku,
      name,
      description,
      category,
      manufacturer,
      status,
      created_at,
      pricing:product_pricing(
        id,
        standard_price,
        volume_price,
        deal_reg_price,
        currency,
        effective_date,
        end_date,
        created_at,
        updated_at
      )
    `)
    .eq('status', 'active')
    .order('name', { ascending: true });

  // Get pricing statistics
  const { data: pricingStats, error: statsError } = await supabase
    .from('product_pricing')
    .select('standard_price, volume_price, deal_reg_price, currency');

  // Calculate pricing statistics
  const calculateStats = () => {
    if (!productsWithPricing || productsError) {
      return {
        totalProducts: 0,
        withPricing: 0,
        withoutPricing: 0,
        avgStandardPrice: 0,
        avgVolumeDiscount: 0,
        avgDealRegDiscount: 0,
      };
    }

    const totalProducts = productsWithPricing.length;
    const withPricing = productsWithPricing.filter(p => p.pricing && p.pricing.length > 0).length;
    const withoutPricing = totalProducts - withPricing;

    let avgStandardPrice = 0;
    let avgVolumeDiscount = 0;
    let avgDealRegDiscount = 0;

    if (pricingStats && !statsError) {
      const validPricing = pricingStats.filter(p => p.standard_price > 0);
      if (validPricing.length > 0) {
        avgStandardPrice = validPricing.reduce((sum, p) => sum + p.standard_price, 0) / validPricing.length;

        const withVolumeDiscount = validPricing.filter(p => p.volume_price && p.volume_price < p.standard_price);
        if (withVolumeDiscount.length > 0) {
          avgVolumeDiscount = withVolumeDiscount.reduce((sum, p) =>
            sum + ((p.standard_price - p.volume_price!) / p.standard_price * 100), 0
          ) / withVolumeDiscount.length;
        }

        const withDealRegDiscount = validPricing.filter(p => p.deal_reg_price && p.deal_reg_price < p.standard_price);
        if (withDealRegDiscount.length > 0) {
          avgDealRegDiscount = withDealRegDiscount.reduce((sum, p) =>
            sum + ((p.standard_price - p.deal_reg_price!) / p.standard_price * 100), 0
          ) / withDealRegDiscount.length;
        }
      }
    }

    return {
      totalProducts,
      withPricing,
      withoutPricing,
      avgStandardPrice,
      avgVolumeDiscount,
      avgDealRegDiscount,
    };
  };

  const stats = calculateStats();

  if (productsError) {
    console.error('Error fetching products with pricing:', productsError);
  }

  if (statsError) {
    console.error('Error fetching pricing statistics:', statsError);
  }

  return (
    <DashboardLayout 
      user={user} 
      title="Pricing Management"
      subtitle={`Managing pricing for ${stats.totalProducts} products`}
    >
      <div className="space-y-6">
        {/* Pricing Statistics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white p-4 rounded-lg border">
            <div className="text-2xl font-bold text-slate-900">{stats.totalProducts}</div>
            <div className="text-sm text-slate-600">Total Products</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-900">{stats.withPricing}</div>
            <div className="text-sm text-green-700">With Pricing</div>
          </div>
          <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
            <div className="text-2xl font-bold text-amber-900">{stats.withoutPricing}</div>
            <div className="text-sm text-amber-700">Missing Pricing</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-900">£{stats.avgStandardPrice.toFixed(0)}</div>
            <div className="text-sm text-blue-700">Avg Standard Price</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="text-2xl font-bold text-purple-900">{stats.avgVolumeDiscount.toFixed(1)}%</div>
            <div className="text-sm text-purple-700">Avg Volume Discount</div>
          </div>
          <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
            <div className="text-2xl font-bold text-emerald-900">{stats.avgDealRegDiscount.toFixed(1)}%</div>
            <div className="text-sm text-emerald-700">Avg Deal Reg Discount</div>
          </div>
        </div>

        {/* Pricing Manager */}
        <PricingManager 
          products={productsWithPricing || []} 
        />
      </div>
    </DashboardLayout>
  );
}
