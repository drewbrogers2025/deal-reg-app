import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { AdminDealSubmissionForm } from "@/components/admin/admin-deal-submission-form";

export default async function StaffSubmitDealPage() {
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

  // Get all active resellers for proxy selection
  const { data: resellers, error: resellersError } = await supabase
    .from('users')
    .select(`
      id,
      email,
      profile:user_profiles(
        company_name,
        first_name,
        last_name,
        phone,
        address
      )
    `)
    .eq('user_role', 'reseller')
    .eq('status', 'approved')
    .order('email', { ascending: true });

  if (resellersError) {
    console.error('Error fetching resellers:', resellersError);
  }

  return (
    <DashboardLayout
      user={user}
      title="Submit Deal (Staff)"
      subtitle="Submit a deal registration on behalf of a reseller"
    >
      <div className="max-w-4xl mx-auto">
        <AdminDealSubmissionForm
          products={products || []}
          resellers={resellers || []}
          currentUser={user}
        />
      </div>
    </DashboardLayout>
  );
}
