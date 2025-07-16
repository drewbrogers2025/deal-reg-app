import { redirect, notFound } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DealService } from "@/lib/services/deal-service";
import { ConflictDetectionService } from "@/lib/services/conflict-detection-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DealDetailsView } from "@/components/deals/deal-details-view";
import { DealReviewActions } from "@/components/staff/deal-review-actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  AlertTriangle,
  FileText,
  Building,
  Calendar,
  User,
  Shield
} from "lucide-react";
import Link from "next/link";

interface AdminDealDetailPageProps {
  params: Promise<{ id: string }>;
}

export default async function AdminDealDetailPage({ params }: AdminDealDetailPageProps) {
  const { id } = await params;
  
  // Get current user
  const user = await UserService.getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  if (user.user_role !== 'site_admin') {
    redirect("/protected");
  }

  const dealService = new DealService();
  const conflictService = new ConflictDetectionService();

  // Get deal details
  const deal = await dealService.getDealById(id, user);
  if (!deal) {
    notFound();
  }

  // Check for conflicts related to this deal
  const conflicts = await conflictService.getConflictsForDeal(id);
  const hasConflicts = conflicts.length > 0;
  const highRiskConflicts = conflicts.filter(c => c.confidence_score >= 70);

  return (
    <DashboardLayout 
      user={user} 
      title={`Deal: ${deal.deal_name}`}
      subtitle="Admin deal review and management"
    >
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin/deals">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to All Deals
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{deal.deal_name}</h1>
              <p className="text-gray-600 mt-1">
                Admin review and management
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge 
              variant={
                deal.status === 'approved' ? 'default' :
                deal.status === 'rejected' ? 'destructive' :
                deal.status === 'under_review' ? 'secondary' :
                'outline'
              }
              className="text-sm"
            >
              {deal.status.replace('_', ' ').toUpperCase()}
            </Badge>
            {hasConflicts && (
              <Link href="/admin/conflicts">
                <Button variant="outline" size="sm" className="flex items-center gap-2 text-red-600 border-red-200">
                  <AlertTriangle className="h-4 w-4" />
                  {conflicts.length} Conflict{conflicts.length !== 1 ? 's' : ''}
                </Button>
              </Link>
            )}
          </div>
        </div>

        {/* Admin Notice */}
        <Card className="border-blue-200 bg-blue-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-blue-600" />
              <div>
                <h3 className="font-medium text-blue-900">
                  Admin Deal Review
                </h3>
                <p className="text-sm text-blue-700">
                  You have full administrative access to review, approve, reject, or modify this deal registration.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Conflict Alert */}
        {hasConflicts && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <div className="flex-1">
                  <h3 className="font-medium text-red-900">
                    {conflicts.length} Active Conflict{conflicts.length !== 1 ? 's' : ''} Detected
                  </h3>
                  <p className="text-sm text-red-700">
                    {highRiskConflicts.length > 0 
                      ? `${highRiskConflicts.length} high-risk conflict${highRiskConflicts.length !== 1 ? 's' : ''} require immediate attention.`
                      : "This deal has potential conflicts with other registrations."
                    }
                  </p>
                </div>
                <Link href="/admin/conflicts">
                  <Button variant="outline" size="sm" className="text-red-600 border-red-200">
                    Resolve Conflicts
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Deal Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Deal Value</p>
                  <p className="text-xl font-bold text-gray-900">
                    £{deal.estimated_value.toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Building className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Customer</p>
                  <p className="text-lg font-bold text-gray-900">
                    {deal.end_customer_company}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Calendar className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Expected Close</p>
                  <p className="text-lg font-bold text-gray-900">
                    {deal.expected_close_date 
                      ? new Date(deal.expected_close_date).toLocaleDateString()
                      : 'Not set'
                    }
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <User className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Reseller</p>
                  <p className="text-lg font-bold text-gray-900">
                    {deal.reseller?.email || 'Unknown'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Deal Details */}
        <DealDetailsView deal={deal} userRole="site_admin" />

        {/* Admin Review Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Admin Review & Management</CardTitle>
          </CardHeader>
          <CardContent>
            <DealReviewActions
              dealId={deal.id}
              currentStatus={deal.status}
              isAssigned={true}
              showFullForm={true}
            />
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
