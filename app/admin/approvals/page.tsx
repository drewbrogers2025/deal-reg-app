import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { PendingApprovalsList } from "@/components/admin/pending-approvals-list";

export default async function ApprovalsPage() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return redirect("/auth/login");
  }

  // Get current user with role check
  const user = await UserService.getCurrentUser();
  
  if (!user || (user.user_role !== 'site_admin' && user.user_role !== 'staff')) {
    return redirect("/unauthorized");
  }

  // Get pending user applications
  const { data: pendingUsers, error } = await supabase
    .from('users')
    .select(`
      id,
      email,
      status,
      user_role,
      created_at,
      updated_at,
      profile:user_profiles(
        first_name,
        last_name,
        phone,
        job_title,
        company_name,
        company_address,
        company_postcode,
        company_country,
        company_website,
        company_registration_number,
        partner_level,
        annual_revenue_band,
        specializations
      )
    `)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching pending users:', error);
  }

  const pendingCount = pendingUsers?.length || 0;

  return (
    <DashboardLayout 
      user={user} 
      title="Pending Approvals"
      subtitle={`${pendingCount} reseller applications awaiting review`}
    >
      <div className="space-y-6">
        {pendingUsers && pendingUsers.length > 0 ? (
          <PendingApprovalsList users={pendingUsers} />
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">All caught up!</h3>
            <p className="text-slate-600">No pending user applications at this time.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
