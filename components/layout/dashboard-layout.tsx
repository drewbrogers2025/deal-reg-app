"use client";

import { ReactNode } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { UserWithProfile } from "@/lib/types/database";

interface DashboardLayoutProps {
  children: ReactNode;
  user: UserWithProfile;
  title: string;
  subtitle?: string;
}

export function DashboardLayout({ children, user, title, subtitle }: DashboardLayoutProps) {
  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <Sidebar userRole={user.user_role} />
      
      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header user={user} title={title} subtitle={subtitle} />
        
        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
