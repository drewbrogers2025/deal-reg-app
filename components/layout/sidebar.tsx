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
  PoundSterling,
  Shield,
  Plus,
  Calculator,
  BookOpen,
  Headphones,
  TrendingUp,
  Archive,
  Edit,
  CheckCircle2,
  Phone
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

  // === ADMIN NAVIGATION ===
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
    badge: 5, // Dynamic
    roles: ["site_admin", "staff"],
  },

  // Deal Management (Admin)
  {
    name: "All Deals",
    href: "/admin/deals",
    icon: FileText,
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
    icon: PoundSterling,
    roles: ["site_admin"],
  },

  // === STAFF NAVIGATION ===
  // Deal Management (Staff)
  {
    name: "My Assigned Deals",
    href: "/staff/deals",
    icon: FileText,
    roles: ["staff"],
  },
  {
    name: "Submit New Deal",
    href: "/staff/deals/new",
    icon: Plus,
    roles: ["staff"],
  },
  {
    name: "Pending Reviews",
    href: "/staff/reviews",
    icon: Clock,
    badge: 4, // Dynamic
    roles: ["staff"],
  },
  {
    name: "Recently Approved",
    href: "/staff/deals/approved",
    icon: CheckCircle2,
    roles: ["staff"],
  },

  // Reseller Support (Staff)
  {
    name: "My Resellers",
    href: "/staff/resellers",
    icon: Users,
    roles: ["staff"],
  },
  {
    name: "Approve Applications",
    href: "/admin/approvals",
    icon: Clock,
    roles: ["staff"],
  },
  {
    name: "Communication Log",
    href: "/staff/communication",
    icon: Phone,
    roles: ["staff"],
  },

  // Pricing Tools (Staff)
  {
    name: "Price Calculator",
    href: "/staff/pricing/calculator",
    icon: Calculator,
    roles: ["staff"],
  },
  {
    name: "Override Requests",
    href: "/staff/pricing/overrides",
    icon: Edit,
    roles: ["staff"],
  },
  {
    name: "Volume Pricing",
    href: "/staff/pricing/volume",
    icon: TrendingUp,
    roles: ["staff"],
  },

  // My Reports (Staff)
  {
    name: "Deal Performance",
    href: "/staff/reports/deals",
    icon: BarChart3,
    roles: ["staff"],
  },
  {
    name: "Reseller Activity",
    href: "/staff/reports/resellers",
    icon: BarChart3,
    roles: ["staff"],
  },
  {
    name: "Monthly Summary",
    href: "/staff/reports/monthly",
    icon: BarChart3,
    roles: ["staff"],
  },

  // Tools (Staff)
  {
    name: "Product Catalog",
    href: "/staff/tools/products",
    icon: Package,
    roles: ["staff"],
  },
  {
    name: "Territory Map",
    href: "/staff/tools/territory",
    icon: BarChart3,
    roles: ["staff"],
  },
  {
    name: "Contact Directory",
    href: "/staff/tools/contacts",
    icon: Phone,
    roles: ["staff"],
  },

  // === RESELLER NAVIGATION ===
  // My Deals (Reseller)
  {
    name: "Active Deals",
    href: "/reseller/deals",
    icon: FileText,
    roles: ["reseller"],
  },
  {
    name: "Register New Deal",
    href: "/reseller/deals/new",
    icon: Plus,
    roles: ["reseller"],
  },
  {
    name: "Draft Deals",
    href: "/reseller/deals/drafts",
    icon: Edit,
    roles: ["reseller"],
  },
  {
    name: "Deal History",
    href: "/reseller/deals/history",
    icon: Archive,
    roles: ["reseller"],
  },

  // Products & Pricing (Reseller)
  {
    name: "Product Catalog",
    href: "/reseller/products",
    icon: Package,
    roles: ["reseller"],
  },
  {
    name: "Pricing Calculator",
    href: "/reseller/pricing/calculator",
    icon: Calculator,
    roles: ["reseller"],
  },
  {
    name: "Volume Discounts",
    href: "/reseller/pricing/volume",
    icon: TrendingUp,
    roles: ["reseller"],
  },

  // My Performance (Reseller)
  {
    name: "Revenue Dashboard",
    href: "/reseller/performance/revenue",
    icon: BarChart3,
    roles: ["reseller"],
  },
  {
    name: "Deal Success Rate",
    href: "/reseller/performance/success",
    icon: CheckCircle2,
    roles: ["reseller"],
  },

  // Resources (Reseller)
  {
    name: "Sales Tools",
    href: "/reseller/resources/tools",
    icon: BookOpen,
    roles: ["reseller"],
  },
  {
    name: "Technical Docs",
    href: "/reseller/resources/docs",
    icon: BookOpen,
    roles: ["reseller"],
  },

  // Support (Reseller)
  {
    name: "Contact My Rep",
    href: "/reseller/support/contact",
    icon: Phone,
    roles: ["reseller"],
  },
  {
    name: "Submit Ticket",
    href: "/reseller/support/ticket",
    icon: Headphones,
    roles: ["reseller"],
  },

  // === SHARED NAVIGATION ===
  // Reports
  {
    name: "System Reports",
    href: "/reports/system",
    icon: BarChart3,
    roles: ["site_admin"],
  },
  {
    name: "My Reports",
    href: "/staff/reports",
    icon: BarChart3,
    roles: ["staff"],
  },
  {
    name: "Monthly Reports",
    href: "/reseller/reports",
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

  // Group items by section based on user role
  const getSections = (role: UserRole) => {
    if (role === 'site_admin') {
      return [
        {
          title: "Dashboard",
          items: filteredItems.filter(item => item.href === "/protected"),
        },
        {
          title: "User Management",
          items: filteredItems.filter(item =>
            item.href.includes("/admin/users") ||
            item.href.includes("/admin/approvals")
          ),
        },
        {
          title: "Deal Management",
          items: filteredItems.filter(item =>
            item.href.includes("/admin/deals") ||
            item.href.includes("/admin/conflicts")
          ),
        },
        {
          title: "Product Management",
          items: filteredItems.filter(item =>
            item.href.includes("/admin/products") ||
            item.href.includes("/admin/pricing")
          ),
        },
        {
          title: "Reports",
          items: filteredItems.filter(item => item.href.includes("/reports")),
        },
        {
          title: "Settings",
          items: filteredItems.filter(item => item.href.includes("/settings")),
        },
      ];
    } else if (role === 'staff') {
      return [
        {
          title: "Dashboard",
          items: filteredItems.filter(item => item.href === "/protected"),
        },
        {
          title: "Deal Management",
          items: filteredItems.filter(item =>
            item.href.includes("/staff/deals") ||
            item.href.includes("/staff/reviews")
          ),
        },
        {
          title: "Reseller Support",
          items: filteredItems.filter(item =>
            item.href.includes("/staff/resellers") ||
            item.href.includes("/staff/communication") ||
            (item.href.includes("/admin/approvals") && item.name === "Approve Applications")
          ),
        },
        {
          title: "Pricing Tools",
          items: filteredItems.filter(item =>
            item.href.includes("/staff/pricing")
          ),
        },
        {
          title: "My Reports",
          items: filteredItems.filter(item => item.href.includes("/staff/reports")),
        },
        {
          title: "Tools",
          items: filteredItems.filter(item => item.href.includes("/staff/tools")),
        },
      ];
    } else { // reseller
      return [
        {
          title: "Dashboard",
          items: filteredItems.filter(item => item.href === "/protected"),
        },
        {
          title: "My Deals",
          items: filteredItems.filter(item =>
            item.href.includes("/reseller/deals")
          ),
        },
        {
          title: "Products & Pricing",
          items: filteredItems.filter(item =>
            item.href.includes("/reseller/products") ||
            item.href.includes("/reseller/pricing")
          ),
        },
        {
          title: "My Performance",
          items: filteredItems.filter(item =>
            item.href.includes("/reseller/performance")
          ),
        },
        {
          title: "Resources",
          items: filteredItems.filter(item =>
            item.href.includes("/reseller/resources")
          ),
        },
        {
          title: "Support",
          items: filteredItems.filter(item =>
            item.href.includes("/reseller/support")
          ),
        },
        {
          title: "Reports",
          items: filteredItems.filter(item => item.href.includes("/reseller/reports")),
        },
      ];
    }
  };

  const sections = getSections(userRole).filter(section => section.items.length > 0);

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
