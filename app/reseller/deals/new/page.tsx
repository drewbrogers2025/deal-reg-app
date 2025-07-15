import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DealSubmissionForm } from "@/components/reseller/deal-submission-form";

export default async function SubmitDealPage() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return redirect("/auth/login");
  }

  // Get current user with role check
  const user = await UserService.getCurrentUser();
  
  if (!user || !['reseller', 'staff', 'site_admin'].includes(user.user_role)) {
    return redirect("/unauthorized");
  }

  // Get all active products with pricing for the deal submission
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
      title="Submit New Deal"
      subtitle="Register a new deal opportunity with end customer details"
    >
      <div className="max-w-4xl mx-auto">
        <DealSubmissionForm
          products={products || []}
          currentUser={user}
        />
      </div>
    </DashboardLayout>
  );
}
