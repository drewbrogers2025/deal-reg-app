import { redirect, notFound } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DealService } from "@/lib/services/deal-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DealDetailsView } from "@/components/deals/deal-details-view";
import { DealReviewActions } from "@/components/staff/deal-review-actions";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  Calendar,
  PoundSterling,
  Package,
  Building,
  Clock
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface DealReviewPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function DealReviewPage({ params }: DealReviewPageProps) {
  const { id } = await params;
  const dealService = new DealService();

  // Get current user
  const user = await UserService.getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  if (!['staff', 'site_admin'].includes(user.user_role)) {
    redirect("/protected");
  }

  // Get deal details
  const deal = await dealService.getDealById(id, user);
  if (!deal) {
    notFound();
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const getStatusBadge = (status: string) => {
    const colorClass = dealService.getStatusColor(status as 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'cancelled');
    const icon = dealService.getStatusIcon(status as 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'cancelled');
    
    return (
      <Badge className={`${colorClass} font-medium text-sm`}>
        <span className="mr-1">{icon}</span>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const canReview = ['submitted', 'under_review'].includes(deal.status);
  const totalProducts = deal.products?.length || 0;
  const isAssignedToMe = deal.assigned_reviewer_id === user.id;
  const isUnassigned = !deal.assigned_reviewer_id;

  // Calculate urgency
  const submittedDate = new Date(deal.submitted_at || '');
  const daysSinceSubmitted = (Date.now() - submittedDate.getTime()) / (1000 * 60 * 60 * 24);
  const isUrgent = daysSinceSubmitted > 7;

  return (
    <DashboardLayout user={user} title={deal.deal_name} subtitle="Deal Review">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/staff/deals">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Reviews
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{deal.deal_name}</h1>
              <div className="flex items-center gap-3 mt-2">
                {getStatusBadge(deal.status)}
                <span className="text-gray-600">
                  Deal ID: {deal.id.slice(0, 8)}...
                </span>
                {isUrgent && (
                  <Badge variant="destructive" className="text-xs">
                    URGENT - {Math.floor(daysSinceSubmitted)} days old
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Review Status Alert */}
        {canReview && (
          <Card className={`border-2 ${isAssignedToMe ? 'border-green-200 bg-green-50' : isUnassigned ? 'border-blue-200 bg-blue-50' : 'border-yellow-200 bg-yellow-50'}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Clock className="h-5 w-5 text-blue-600" />
                  <div>
                    <h3 className="font-medium text-gray-900">
                      {isAssignedToMe 
                        ? 'This deal is assigned to you for review'
                        : isUnassigned 
                        ? 'This deal is available for review'
                        : 'This deal is assigned to another reviewer'
                      }
                    </h3>
                    <p className="text-sm text-gray-600">
                      Submitted {formatDistanceToNow(submittedDate, { addSuffix: true })}
                      {deal.assigned_reviewer?.email && !isAssignedToMe && (
                        <span> • Assigned to {deal.assigned_reviewer.email}</span>
                      )}
                    </p>
                  </div>
                </div>
                {(isAssignedToMe || isUnassigned) && (
                  <DealReviewActions 
                    dealId={deal.id} 
                    currentStatus={deal.status}
                    isAssigned={isAssignedToMe}
                  />
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <PoundSterling className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Deal Value</p>
                  <p className="text-xl font-bold text-gray-900">
                    {dealService.formatCurrency(deal.estimated_value, deal.currency)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Package className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Products</p>
                  <p className="text-xl font-bold text-gray-900">{totalProducts}</p>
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
                  <p className="text-sm font-medium text-gray-900">
                    {formatDate(deal.expected_close_date)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Building className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Reseller</p>
                  <p className="text-sm font-medium text-gray-900">
                    {deal.reseller?.profile?.[0]?.company_name || 'Unknown'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Deal Details */}
        <DealDetailsView deal={deal} userRole="staff" />

        {/* Review Actions (if applicable) */}
        {canReview && (isAssignedToMe || isUnassigned) && (
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Review Actions</h3>
              <DealReviewActions 
                dealId={deal.id} 
                currentStatus={deal.status}
                isAssigned={isAssignedToMe}
                showFullForm={true}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
