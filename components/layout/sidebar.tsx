"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { 
  Home, 
  Users, 
  FileText, 
  BarChart3, 
  Settings, 
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  Clock,

  Package,
  DollarSign,
  UserCheck,
  Shield
} from "lucide-react";
import { UserRole } from "@/lib/types/database";

interface SidebarProps {
  userRole: UserRole;
  className?: string;
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  roles: UserRole[];
}

const navigationItems: NavItem[] = [
  // Dashboard
  {
    name: "Dashboard",
    href: "/protected",
    icon: Home,
    roles: ["site_admin", "staff", "reseller"],
  },
  
  // User Management (Admin/Staff)
  {
    name: "User Management",
    href: "/admin/users",
    icon: Users,
    roles: ["site_admin", "staff"],
  },
  {
    name: "Pending Approvals",
    href: "/admin/approvals",
    icon: Clock,
    badge: 5, // This would be dynamic
    roles: ["site_admin", "staff"],
  },
  {
    name: "Reseller Applications",
    href: "/admin/applications",
    icon: UserCheck,
    roles: ["site_admin"],
  },
  
  // Deal Management
  {
    name: "All Deals",
    href: "/admin/deals",
    icon: FileText,
    roles: ["site_admin", "staff"],
  },
  {
    name: "My Deals",
    href: "/reseller/deals",
    icon: FileText,
    roles: ["reseller"],
  },
  {
    name: "Register New Deal",
    href: "/reseller/deals/new",
    icon: FileText,
    roles: ["reseller"],
  },
  {
    name: "Pending Reviews",
    href: "/staff/reviews",
    icon: Clock,
    badge: 12, // Dynamic
    roles: ["site_admin", "staff"],
  },
  {
    name: "Conflict Resolution",
    href: "/admin/conflicts",
    icon: AlertTriangle,
    badge: 3, // Dynamic
    roles: ["site_admin", "staff"],
  },
  
  // Product Management (Admin)
  {
    name: "Product Catalog",
    href: "/admin/products",
    icon: Package,
    roles: ["site_admin"],
  },
  {
    name: "Pricing Management",
    href: "/admin/pricing",
    icon: DollarSign,
    roles: ["site_admin"],
  },
  
  // Reports
  {
    name: "Dashboard Metrics",
    href: "/reports/dashboard",
    icon: BarChart3,
    roles: ["site_admin", "staff"],
  },
  {
    name: "Performance Reports",
    href: "/reports/performance",
    icon: BarChart3,
    roles: ["site_admin", "staff"],
  },
  {
    name: "My Performance",
    href: "/reseller/performance",
    icon: BarChart3,
    roles: ["reseller"],
  },
  
  // Settings
  {
    name: "System Settings",
    href: "/admin/settings",
    icon: Settings,
    roles: ["site_admin"],
  },
];

export function Sidebar({ userRole, className }: SidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const pathname = usePathname();

  // Filter navigation items based on user role
  const filteredItems = navigationItems.filter(item => 
    item.roles.includes(userRole)
  );

  // Group items by section
  const sections = [
    {
      title: "Dashboard",
      items: filteredItems.filter(item => item.href.includes("/protected") || item.href === "/protected"),
    },
    {
      title: "User Management", 
      items: filteredItems.filter(item => 
        item.href.includes("/admin/users") || 
        item.href.includes("/admin/approvals") ||
        item.href.includes("/admin/applications")
      ),
    },
    {
      title: "Deal Management",
      items: filteredItems.filter(item => 
        item.href.includes("/deals") || 
        item.href.includes("/reviews") ||
        item.href.includes("/conflicts")
      ),
    },
    {
      title: "Product Management",
      items: filteredItems.filter(item => 
        item.href.includes("/products") || 
        item.href.includes("/pricing")
      ),
    },
    {
      title: "Reports",
      items: filteredItems.filter(item => 
        item.href.includes("/reports") ||
        item.href.includes("/performance")
      ),
    },
    {
      title: "Settings",
      items: filteredItems.filter(item => item.href.includes("/settings")),
    },
  ].filter(section => section.items.length > 0);

  return (
    <div className={cn(
      "flex flex-col bg-white border-r border-slate-200 transition-all duration-300",
      isCollapsed ? "w-16" : "w-64",
      className
    )}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-200">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <Shield className="h-8 w-8 text-blue-600" />
            <span className="text-xl font-bold text-slate-900">DealReg</span>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1 rounded-md hover:bg-slate-100 transition-colors"
        >
          {isCollapsed ? (
            <ChevronRight className="h-4 w-4 text-slate-600" />
          ) : (
            <ChevronLeft className="h-4 w-4 text-slate-600" />
          )}
        </button>
      </div>

      {/* User Role Indicator */}
      {!isCollapsed && (
        <div className="px-4 py-2 bg-blue-50 border-b border-slate-200">
          <div className="text-xs font-medium text-blue-600 uppercase tracking-wide">
            {userRole.replace('_', ' ')}
          </div>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4">
        {sections.map((section, sectionIndex) => (
          <div key={section.title} className={sectionIndex > 0 ? "mt-6" : ""}>
            {!isCollapsed && (
              <div className="px-4 mb-2">
                <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wide">
                  {section.title}
                </h3>
              </div>
            )}
            <div className="space-y-1 px-2">
              {section.items.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-2 py-2 rounded-md text-sm font-medium transition-colors",
                      isActive
                        ? "bg-blue-100 text-blue-700"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    )}
                  >
                    <Icon className={cn(
                      "h-5 w-5 flex-shrink-0",
                      isActive ? "text-blue-600" : "text-slate-400"
                    )} />
                    {!isCollapsed && (
                      <>
                        <span className="flex-1">{item.name}</span>
                        {item.badge && (
                          <span className={cn(
                            "inline-flex items-center justify-center px-2 py-1 text-xs font-bold rounded-full",
                            isActive
                              ? "bg-blue-200 text-blue-800"
                              : "bg-red-100 text-red-800"
                          )}>
                            {item.badge}
                          </span>
                        )}
                      </>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </div>
  );
}
