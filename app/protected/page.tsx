import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DashboardService } from "@/lib/services/dashboard-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { MetricCard } from "@/components/dashboard/metric-card";
import { AlertCard } from "@/components/dashboard/alert-card";
import { QuickActions } from "@/components/dashboard/quick-actions";
import {
  Briefcase,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileText,
  Users,
  BarChart3,
  Settings,
  Plus,
  Eye
} from "lucide-react";

export default async function ProtectedPage() {
  const supabase = await createClient();

  const {
    data: { user: authUser },
  } = await supabase.auth.getUser();

  if (!authUser) {
    return redirect("/auth/login");
  }

  // Get user with profile information
  const user = await UserService.getCurrentUser();

  if (!user) {
    return redirect("/auth/complete-profile");
  }

  // Get real dashboard metrics
  const dashboardService = new DashboardService();
  const dashboardMetrics = await dashboardService.getMetrics(user);

  const metrics = [
    {
      title: "Total Deals",
      value: dashboardMetrics.totalDeals,
      icon: <Briefcase className="h-6 w-6 text-blue-600" />,
      iconBgColor: "bg-blue-100",
    },
    {
      title: "Pending Reviews",
      value: dashboardMetrics.pendingReviews,
      icon: <Clock className="h-6 w-6 text-amber-600" />,
      iconBgColor: "bg-amber-100",
    },
    {
      title: user.user_role === 'reseller' ? "Approved Deals" : "Approved Today",
      value: user.user_role === 'reseller' ? dashboardMetrics.approvedDeals : (dashboardMetrics.approvedToday || 0),
      icon: <CheckCircle className="h-6 w-6 text-emerald-600" />,
      iconBgColor: "bg-emerald-100",
    },
    {
      title: user.user_role === 'reseller' ? "Deal Value" : "Active Conflicts",
      value: user.user_role === 'reseller'
        ? dashboardService.formatCurrency(dashboardMetrics.totalValue)
        : (dashboardMetrics.activeConflicts || 0),
      icon: user.user_role === 'reseller'
        ? <BarChart3 className="h-6 w-6 text-green-600" />
        : <AlertTriangle className="h-6 w-6 text-red-600" />,
      iconBgColor: user.user_role === 'reseller' ? "bg-green-100" : "bg-red-100",
    },
  ];

  // Get real alerts
  const alerts = await dashboardService.getAlerts(user);

  // Quick actions based on user role
  const quickActions = user.user_role === 'site_admin' ? [
    {
      id: "1",
      title: "Review Pending Deals",
      description: `${dashboardMetrics.pendingReviews} deals awaiting approval`,
      icon: <Eye className="h-5 w-5 text-blue-600" />,
      href: "/admin/deals?status=pending"
    },
    {
      id: "2",
      title: "Resolve Conflicts",
      description: `${dashboardMetrics.activeConflicts || 0} conflicts need attention`,
      icon: <AlertTriangle className="h-5 w-5 text-red-600" />,
      href: "/admin/conflicts"
    },
    {
      id: "3",
      title: "Approve Users",
      description: "5 resellers pending approval",
      icon: <Users className="h-5 w-5 text-green-600" />,
      href: "/admin/approvals"
    },
    {
      id: "4",
      title: "View Reports",
      description: "System performance metrics",
      icon: <BarChart3 className="h-5 w-5 text-purple-600" />,
      href: "/reports/dashboard"
    },
    {
      id: "5",
      title: "Manage Products",
      description: "Update catalog and pricing",
      icon: <Settings className="h-5 w-5 text-gray-600" />,
      href: "/admin/products"
    },
    {
      id: "6",
      title: "System Settings",
      description: "Configure system parameters",
      icon: <Settings className="h-5 w-5 text-gray-600" />,
      href: "/admin/settings"
    }
  ] : user.user_role === 'staff' ? [
    {
      id: "1",
      title: "My Assigned Deals",
      description: "18 deals assigned to you",
      icon: <FileText className="h-5 w-5 text-blue-600" />,
      href: "/staff/deals"
    },
    {
      id: "2",
      title: "Submit New Deal",
      description: "Register deal for reseller",
      icon: <Plus className="h-5 w-5 text-green-600" />,
      href: "/staff/deals/new"
    },
    {
      id: "3",
      title: "My Resellers",
      description: "Manage reseller relationships",
      icon: <Users className="h-5 w-5 text-purple-600" />,
      href: "/staff/resellers"
    }
  ] : [
    {
      id: "1",
      title: "Register New Deal",
      description: "Start a new deal registration",
      icon: <Plus className="h-5 w-5 text-green-600" />,
      href: "/reseller/deals/new"
    },
    {
      id: "2",
      title: "My Active Deals",
      description: "View and manage your deals",
      icon: <FileText className="h-5 w-5 text-blue-600" />,
      href: "/reseller/deals"
    },
    {
      id: "3",
      title: "Performance Dashboard",
      description: "View your sales metrics",
      icon: <BarChart3 className="h-5 w-5 text-purple-600" />,
      href: "/reseller/performance"
    }
  ];

  const getDashboardTitle = (role: string) => {
    switch (role) {
      case 'site_admin':
        return 'Admin Dashboard';
      case 'staff':
        return 'Staff Dashboard';
      case 'reseller':
        return 'Reseller Dashboard';
      default:
        return 'Dashboard';
    }
  };

  const getDashboardSubtitle = (role: string) => {
    switch (role) {
      case 'site_admin':
        return 'System overview and management';
      case 'staff':
        return 'Deal management and reseller support';
      case 'reseller':
        return 'Deal registration and performance tracking';
      default:
        return 'Welcome to your dashboard';
    }
  };

  return (
    <DashboardLayout
      user={user}
      title={getDashboardTitle(user.user_role)}
      subtitle={getDashboardSubtitle(user.user_role)}
    >
      <div className="space-y-6">
        {/* Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {metrics.map((metric, index) => (
            <MetricCard
              key={index}
              title={metric.title}
              value={metric.value}
              icon={metric.icon}
              iconBgColor={metric.iconBgColor}
            />
          ))}
        </div>

        {/* Alerts */}
        <AlertCard alerts={alerts} />

        {/* Quick Actions */}
        <QuickActions actions={quickActions} />
      </div>
    </DashboardLayout>
  );
}
