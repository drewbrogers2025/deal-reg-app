"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Search, 
  Filter, 
  MoreHorizontal,
  Mail,
  Building2,
  Calendar,
  Shield,
  User,
  Users
} from "lucide-react";

interface UserData {
  id: string;
  email: string;
  status: string;
  user_role: string;
  created_at: string;
  updated_at: string;
  profile: {
    first_name: string;
    last_name: string;
    phone?: string;
    job_title?: string;
    company_name: string;
    company_address?: string;
    company_postcode?: string;
    company_country?: string;
    company_website?: string;
    company_registration_number?: string;
    partner_level?: string;
    annual_revenue_band?: string;
    specializations?: string[];
    approved_at?: string;
    approved_by?: string;
  }[];
}

interface UserManagementTableProps {
  users: UserData[];
}

export function UserManagementTable({ users }: UserManagementTableProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [roleFilter, setRoleFilter] = useState("all");

  // Filter users based on search and filters
  const filteredUsers = users.filter(user => {
    const profile = user.profile[0];
    const matchesSearch = 
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile?.company_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || user.status === statusFilter;
    const matchesRole = roleFilter === "all" || user.user_role === roleFilter;
    
    return matchesSearch && matchesStatus && matchesRole;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-amber-100 text-amber-800">Pending</Badge>;
      case 'approved':
        return <Badge className="bg-green-100 text-green-800">Approved</Badge>;
      case 'rejected':
        return <Badge className="bg-red-100 text-red-800">Rejected</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'site_admin':
        return <Badge className="bg-purple-100 text-purple-800"><Shield className="h-3 w-3 mr-1" />Admin</Badge>;
      case 'staff':
        return <Badge className="bg-blue-100 text-blue-800"><Users className="h-3 w-3 mr-1" />Staff</Badge>;
      case 'reseller':
        return <Badge className="bg-emerald-100 text-emerald-800"><User className="h-3 w-3 mr-1" />Reseller</Badge>;
      default:
        return <Badge variant="secondary">{role}</Badge>;
    }
  };

  const getPartnerLevelBadge = (level?: string) => {
    if (!level) return null;
    
    switch (level.toLowerCase()) {
      case 'platinum':
        return <Badge className="bg-purple-100 text-purple-800">Platinum</Badge>;
      case 'gold':
        return <Badge className="bg-yellow-100 text-yellow-800">Gold</Badge>;
      case 'silver':
        return <Badge className="bg-gray-100 text-gray-800">Silver</Badge>;
      case 'bronze':
        return <Badge className="bg-orange-100 text-orange-800">Bronze</Badge>;
      default:
        return <Badge variant="secondary">{level}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            All Users ({filteredUsers.length})
          </CardTitle>
          
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full sm:w-64"
              />
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="site_admin">Admin</SelectItem>
                <SelectItem value="staff">Staff</SelectItem>
                <SelectItem value="reseller">Reseller</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {filteredUsers.map((user) => {
            const profile = user.profile[0];
            
            return (
              <div key={user.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* User Header */}
                    <div className="flex items-center gap-3 mb-2">
                      <div className="h-10 w-10 rounded-full bg-blue-600 flex items-center justify-center">
                        <span className="text-sm font-medium text-white">
                          {profile?.first_name?.[0] || user.email[0].toUpperCase()}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-medium text-slate-900">
                            {profile?.first_name && profile?.last_name
                              ? `${profile.first_name} ${profile.last_name}`
                              : user.email
                            }
                          </h3>
                          {getStatusBadge(user.status)}
                          {getRoleBadge(user.user_role)}
                          {getPartnerLevelBadge(profile?.partner_level)}
                        </div>
                        <div className="flex items-center gap-4 text-sm text-slate-600">
                          <div className="flex items-center gap-1">
                            <Mail className="h-4 w-4" />
                            {user.email}
                          </div>
                          {profile?.company_name && (
                            <div className="flex items-center gap-1">
                              <Building2 className="h-4 w-4" />
                              {profile.company_name}
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Joined {formatDate(user.created_at)}
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Additional Details */}
                    {profile && (
                      <div className="ml-13 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
                        {profile.job_title && (
                          <div>
                            <span className="text-slate-500">Position:</span> {profile.job_title}
                          </div>
                        )}
                        {profile.annual_revenue_band && (
                          <div>
                            <span className="text-slate-500">Revenue:</span> {profile.annual_revenue_band}
                          </div>
                        )}
                        {profile.company_country && (
                          <div>
                            <span className="text-slate-500">Country:</span> {profile.company_country}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
          
          {filteredUsers.length === 0 && (
            <div className="text-center py-8">
              <Filter className="mx-auto h-12 w-12 text-slate-400 mb-4" />
              <h3 className="text-lg font-medium text-slate-900 mb-2">No users found</h3>
              <p className="text-slate-600">Try adjusting your search or filter criteria.</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
