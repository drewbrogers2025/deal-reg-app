"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Mail, 
  Phone, 
  Globe, 
  MapPin, 
  User, 
  Calendar,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
// import { UserApprovalModal } from "./user-approval-modal";

interface PendingUser {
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
  }[];
}

interface PendingApprovalsListProps {
  users: PendingUser[];
}

export function PendingApprovalsList({ users }: PendingApprovalsListProps) {
  const [selectedUser, setSelectedUser] = useState<PendingUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleReviewUser = (user: PendingUser) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const getPartnerLevelColor = (level?: string) => {
    switch (level?.toLowerCase()) {
      case 'platinum':
        return 'bg-purple-100 text-purple-800';
      case 'gold':
        return 'bg-yellow-100 text-yellow-800';
      case 'silver':
        return 'bg-gray-100 text-gray-800';
      case 'bronze':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  // const formatDate = (dateString: string) => {
  //   return new Date(dateString).toLocaleDateString('en-GB', {
  //     day: 'numeric',
  //     month: 'short',
  //     year: 'numeric',
  //     hour: '2-digit',
  //     minute: '2-digit'
  //   });
  // };

  const getDaysAgo = (dateString: string) => {
    const days = Math.floor((Date.now() - new Date(dateString).getTime()) / (1000 * 60 * 60 * 24));
    if (days === 0) return 'Today';
    if (days === 1) return '1 day ago';
    return `${days} days ago`;
  };

  return (
    <>
      <div className="grid gap-6">
        {users.map((user) => {
          const profile = user.profile[0];
          const daysAgo = getDaysAgo(user.created_at);
          const isUrgent = new Date(user.created_at) < new Date(Date.now() - 3 * 24 * 60 * 60 * 1000); // 3+ days old

          return (
            <Card key={user.id} className={`transition-shadow hover:shadow-md ${isUrgent ? 'border-l-4 border-l-amber-500' : ''}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <CardTitle className="text-xl">
                        {profile.first_name} {profile.last_name}
                      </CardTitle>
                      {profile.partner_level && (
                        <Badge className={getPartnerLevelColor(profile.partner_level)}>
                          {profile.partner_level} Partner
                        </Badge>
                      )}
                      {isUrgent && (
                        <Badge variant="destructive" className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          Urgent
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-slate-600">
                      <div className="flex items-center gap-1">
                        <Building2 className="h-4 w-4" />
                        {profile.company_name}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        Applied {daysAgo}
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={() => handleReviewUser(user)}
                    className="flex items-center gap-2"
                  >
                    <User className="h-4 w-4" />
                    Review Application
                  </Button>
                </div>
              </CardHeader>
              
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Contact Information */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-900">Contact Details</h4>
                    <div className="space-y-1 text-sm">
                      <div className="flex items-center gap-2">
                        <Mail className="h-4 w-4 text-slate-400" />
                        <span>{user.email}</span>
                      </div>
                      {profile.phone && (
                        <div className="flex items-center gap-2">
                          <Phone className="h-4 w-4 text-slate-400" />
                          <span>{profile.phone}</span>
                        </div>
                      )}
                      {profile.job_title && (
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4 text-slate-400" />
                          <span>{profile.job_title}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Company Information */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-900">Company Details</h4>
                    <div className="space-y-1 text-sm">
                      {profile.company_website && (
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4 text-slate-400" />
                          <a 
                            href={profile.company_website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline"
                          >
                            {profile.company_website}
                          </a>
                        </div>
                      )}
                      {(profile.company_address || profile.company_postcode) && (
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-slate-400" />
                          <span>
                            {profile.company_address && `${profile.company_address}, `}
                            {profile.company_postcode}
                            {profile.company_country && `, ${profile.company_country}`}
                          </span>
                        </div>
                      )}
                      {profile.company_registration_number && (
                        <div className="text-xs text-slate-500">
                          Reg: {profile.company_registration_number}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Business Information */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-slate-900">Business Profile</h4>
                    <div className="space-y-1 text-sm">
                      {profile.annual_revenue_band && (
                        <div>
                          <span className="text-slate-500">Revenue:</span> {profile.annual_revenue_band}
                        </div>
                      )}
                      {profile.specializations && profile.specializations.length > 0 && (
                        <div>
                          <span className="text-slate-500">Specializations:</span>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {profile.specializations.slice(0, 3).map((spec, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {spec}
                              </Badge>
                            ))}
                            {profile.specializations.length > 3 && (
                              <Badge variant="secondary" className="text-xs">
                                +{profile.specializations.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-green-600 border-green-200 hover:bg-green-50"
                    onClick={() => handleReviewUser(user)}
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Quick Approve
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="text-red-600 border-red-200 hover:bg-red-50"
                    onClick={() => handleReviewUser(user)}
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Decline
                  </Button>
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => handleReviewUser(user)}
                  >
                    Full Review
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* User Approval Modal - TODO: Implement */}
      {selectedUser && isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Review Application</h2>
            <p className="text-slate-600 mb-4">
              Full approval modal will be implemented next. For now, you can approve users manually in the database.
            </p>
            <Button onClick={() => setIsModalOpen(false)}>Close</Button>
          </div>
        </div>
      )}
    </>
  );
}
