import { redirect, notFound } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DealService } from "@/lib/services/deal-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DealDetailsView } from "@/components/deals/deal-details-view";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowLeft,
  Edit,
  Calendar,
  PoundSterling,
  Package
} from "lucide-react";
import Link from "next/link";

interface DealDetailsPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default async function DealDetailsPage({ params }: DealDetailsPageProps) {
  const { id } = await params;
  const dealService = new DealService();

  // Get current user
  const user = await UserService.getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  if (user.user_role !== 'reseller') {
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

  const canEdit = deal.status === 'draft';
  const totalProducts = deal.products?.length || 0;

  return (
    <DashboardLayout user={user} title={deal.deal_name} subtitle="Deal Details">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/reseller/deals">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Deals
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{deal.deal_name}</h1>
              <div className="flex items-center gap-3 mt-2">
                {getStatusBadge(deal.status)}
                <span className="text-gray-600">
                  Deal ID: {deal.id.slice(0, 8)}...
                </span>
              </div>
            </div>
          </div>
          
          {canEdit && (
            <Link href={`/reseller/deals/${id}/edit`}>
              <Button className="flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Edit Deal
              </Button>
            </Link>
          )}
        </div>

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
                  <Calendar className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Install Date</p>
                  <p className="text-sm font-medium text-gray-900">
                    {formatDate(deal.expected_install_date)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Deal Details */}
        <DealDetailsView deal={deal} userRole="reseller" />
      </div>
    </DashboardLayout>
  );
}
