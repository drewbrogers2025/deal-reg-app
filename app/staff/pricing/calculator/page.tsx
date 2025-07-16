import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PricingCalculator } from "@/components/pricing/pricing-calculator";

export default async function StaffPricingCalculatorPage() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return redirect("/auth/login");
  }

  // Get current user with role check
  const user = await UserService.getCurrentUser();
  
  if (!user || !['staff', 'site_admin'].includes(user.user_role)) {
    return redirect("/unauthorized");
  }

  // Get all active products with pricing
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
    .eq('status', 'active')
    .order('name', { ascending: true });

  if (productsError) {
    console.error('Error fetching products:', productsError);
  }

  return (
    <DashboardLayout
      user={user}
      title="Pricing Calculator"
      subtitle="Calculate pricing and generate professional quotations"
    >
      <div className="max-w-6xl mx-auto">
        <PricingCalculator
          products={products || []}
          userRole={user.user_role}
          userEmail={user.email}
        />
      </div>
    </DashboardLayout>
  );
}
