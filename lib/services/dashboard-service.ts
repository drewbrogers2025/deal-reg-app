import { createClient } from "@/lib/supabase/server";
import { UserWithProfile } from "@/lib/types/database";

export interface DashboardMetrics {
  totalDeals: number;
  pendingReviews: number;
  approvedDeals: number;
  totalValue: number;
  activeConflicts?: number;
  approvedToday?: number;
}

export interface DashboardAlert {
  id: string;
  type: "error" | "warning" | "info";
  title: string;
  description: string;
  action?: {
    label: string;
    href: string;
  };
}

export class DashboardService {
  async getResellerMetrics(userId: string): Promise<DashboardMetrics> {
    const supabase = await createClient();

    // Get total deals for this reseller
    const { data: totalDealsData } = await supabase
      .from('deals')
      .select('id, estimated_value')
      .eq('reseller_id', userId);

    // Get pending reviews for this reseller
    const { data: pendingData } = await supabase
      .from('deals')
      .select('id')
      .eq('reseller_id', userId)
      .in('status', ['submitted', 'under_review']);

    // Get approved deals for this reseller
    const { data: approvedData } = await supabase
      .from('deals')
      .select('id')
      .eq('reseller_id', userId)
      .eq('status', 'approved');

    // Calculate total value
    const totalValue = totalDealsData?.reduce((sum, deal) => {
      return sum + (deal.estimated_value || 0);
    }, 0) || 0;

    return {
      totalDeals: totalDealsData?.length || 0,
      pendingReviews: pendingData?.length || 0,
      approvedDeals: approvedData?.length || 0,
      totalValue: Math.round(totalValue),
    };
  }

  async getStaffMetrics(userId: string): Promise<DashboardMetrics> {
    const supabase = await createClient();

    // Get deals assigned to this staff member
    const { data: assignedDeals } = await supabase
      .from('deals')
      .select('id, estimated_value')
      .eq('assigned_reviewer_id', userId);

    // Get pending reviews assigned to this staff member
    const { data: pendingData } = await supabase
      .from('deals')
      .select('id')
      .eq('assigned_reviewer_id', userId)
      .in('status', ['submitted', 'under_review']);

    // Get deals approved today by this staff member
    const today = new Date().toISOString().split('T')[0];
    const { data: approvedTodayData } = await supabase
      .from('deals')
      .select('id')
      .eq('approved_by', userId)
      .gte('approved_at', `${today}T00:00:00.000Z`)
      .lt('approved_at', `${today}T23:59:59.999Z`);

    // Get active conflicts
    const { data: conflictsData } = await supabase
      .from('deal_conflicts')
      .select('id')
      .eq('resolution_status', 'pending');

    return {
      totalDeals: assignedDeals?.length || 0,
      pendingReviews: pendingData?.length || 0,
      approvedToday: approvedTodayData?.length || 0,
      activeConflicts: conflictsData?.length || 0,
      approvedDeals: 0, // Not relevant for staff
      totalValue: 0, // Not relevant for staff
    };
  }

  async getAdminMetrics(): Promise<DashboardMetrics> {
    const supabase = await createClient();

    // Get all deals
    const { data: allDeals } = await supabase
      .from('deals')
      .select('id, estimated_value, status');

    // Get pending reviews
    const { data: pendingData } = await supabase
      .from('deals')
      .select('id')
      .in('status', ['submitted', 'under_review']);

    // Get deals approved today
    const today = new Date().toISOString().split('T')[0];
    const { data: approvedTodayData } = await supabase
      .from('deals')
      .select('id')
      .eq('status', 'approved')
      .gte('approved_at', `${today}T00:00:00.000Z`)
      .lt('approved_at', `${today}T23:59:59.999Z`);

    // Get active conflicts
    const { data: conflictsData } = await supabase
      .from('deal_conflicts')
      .select('id')
      .eq('resolution_status', 'pending');

    return {
      totalDeals: allDeals?.length || 0,
      pendingReviews: pendingData?.length || 0,
      approvedToday: approvedTodayData?.length || 0,
      activeConflicts: conflictsData?.length || 0,
      approvedDeals: 0, // Not relevant for admin
      totalValue: 0, // Not relevant for admin
    };
  }

  async getMetrics(user: UserWithProfile): Promise<DashboardMetrics> {
    switch (user.user_role) {
      case 'reseller':
        return this.getResellerMetrics(user.id);
      case 'staff':
        return this.getStaffMetrics(user.id);
      case 'site_admin':
        return this.getAdminMetrics();
      default:
        return {
          totalDeals: 0,
          pendingReviews: 0,
          approvedDeals: 0,
          totalValue: 0,
        };
    }
  }

  async getAlerts(user: UserWithProfile): Promise<DashboardAlert[]> {
    const supabase = await createClient();
    const alerts: DashboardAlert[] = [];

    if (user.user_role === 'reseller') {
      // Check for deals pending review for more than 7 days
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { data: overdueDeals } = await supabase
        .from('deals')
        .select('id')
        .eq('reseller_id', user.id)
        .in('status', ['submitted', 'under_review'])
        .lt('submitted_at', sevenDaysAgo.toISOString());

      if (overdueDeals && overdueDeals.length > 0) {
        alerts.push({
          id: 'overdue-deals',
          type: 'warning',
          title: 'Deals Pending Review',
          description: `${overdueDeals.length} deal(s) have been pending review for more than 7 days`,
          action: {
            label: 'View Deals',
            href: '/reseller/deals?status=pending'
          }
        });
      }
    }

    if (user.user_role === 'staff' || user.user_role === 'site_admin') {
      // Check for pending user approvals
      const { data: pendingUsers } = await supabase
        .from('users')
        .select('id')
        .eq('status', 'pending');

      if (pendingUsers && pendingUsers.length > 0) {
        alerts.push({
          id: 'pending-users',
          type: 'info',
          title: 'User Approvals Needed',
          description: `${pendingUsers.length} user(s) are waiting for approval`,
          action: {
            label: 'Review Users',
            href: '/admin/users'
          }
        });
      }

      // Check for active conflicts
      const { data: conflicts } = await supabase
        .from('deal_conflicts')
        .select('id')
        .eq('resolution_status', 'pending');

      if (conflicts && conflicts.length > 0) {
        alerts.push({
          id: 'active-conflicts',
          type: 'error',
          title: 'Deal Conflicts Need Resolution',
          description: `${conflicts.length} deal conflict(s) require immediate attention`,
          action: {
            label: 'Resolve Conflicts',
            href: '/admin/conflicts'
          }
        });
      }
    }

    return alerts;
  }

  formatCurrency(value: number): string {
    if (value >= 1000000) {
      return `£${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `£${(value / 1000).toFixed(0)}k`;
    } else {
      return `£${value.toFixed(0)}`;
    }
  }
}
