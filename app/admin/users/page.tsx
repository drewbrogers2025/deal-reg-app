import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { UserManagementTable } from "@/components/admin/user-management-table";

export default async function UsersPage() {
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

  // Get all users with their profiles
  const { data: allUsers, error } = await supabase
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
        specializations,
        approved_at,
        approved_by
      )
    `)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching users:', error);
  }

  // Get user statistics
  const stats = {
    total: allUsers?.length || 0,
    pending: allUsers?.filter(u => u.status === 'pending').length || 0,
    approved: allUsers?.filter(u => u.status === 'approved').length || 0,
    rejected: allUsers?.filter(u => u.status === 'rejected').length || 0,
    admins: allUsers?.filter(u => u.user_role === 'site_admin').length || 0,
    staff: allUsers?.filter(u => u.user_role === 'staff').length || 0,
    resellers: allUsers?.filter(u => u.user_role === 'reseller').length || 0,
  };

  return (
    <DashboardLayout 
      user={user} 
      title="User Management"
      subtitle={`Managing ${stats.total} users across the platform`}
    >
      <div className="space-y-6">
        {/* Statistics Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          <div className="bg-white p-4 rounded-lg border">
            <div className="text-2xl font-bold text-slate-900">{stats.total}</div>
            <div className="text-sm text-slate-600">Total Users</div>
          </div>
          <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
            <div className="text-2xl font-bold text-amber-900">{stats.pending}</div>
            <div className="text-sm text-amber-700">Pending</div>
          </div>
          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-900">{stats.approved}</div>
            <div className="text-sm text-green-700">Approved</div>
          </div>
          <div className="bg-red-50 p-4 rounded-lg border border-red-200">
            <div className="text-2xl font-bold text-red-900">{stats.rejected}</div>
            <div className="text-sm text-red-700">Rejected</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
            <div className="text-2xl font-bold text-purple-900">{stats.admins}</div>
            <div className="text-sm text-purple-700">Admins</div>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-900">{stats.staff}</div>
            <div className="text-sm text-blue-700">Staff</div>
          </div>
          <div className="bg-emerald-50 p-4 rounded-lg border border-emerald-200">
            <div className="text-2xl font-bold text-emerald-900">{stats.resellers}</div>
            <div className="text-sm text-emerald-700">Resellers</div>
          </div>
        </div>

        {/* User Management Table */}
        {allUsers && allUsers.length > 0 ? (
          <UserManagementTable users={allUsers} />
        ) : (
          <div className="text-center py-12">
            <div className="mx-auto w-24 h-24 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">No users found</h3>
            <p className="text-slate-600">No users have been registered yet.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
