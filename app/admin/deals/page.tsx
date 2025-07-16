import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DealService } from "@/lib/services/deal-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DealsTable } from "@/components/deals/deals-table";
import { DealsFilters } from "@/components/deals/deals-filters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  FileText,
  Clock,
  AlertTriangle,
  Eye,
  Plus,
  CheckCircle2,
  XCircle,
  DollarSign
} from "lucide-react";
import Link from "next/link";

interface SearchParams {
  status?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  min_value?: string;
  max_value?: string;
  assigned?: string;
  reseller?: string;
}

export default async function AdminDealsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const dealService = new DealService();

  // Get current user
  const user = await UserService.getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  if (user.user_role !== 'site_admin') {
    redirect("/protected");
  }

  // Parse filters from search params - Admin sees all deals by default
  const filters = {
    status: params.status ? params.status.split(',') : undefined,
    search: params.search,
    date_from: params.date_from,
    date_to: params.date_to,
    min_value: params.min_value ? parseInt(params.min_value) : undefined,
    max_value: params.max_value ? parseInt(params.max_value) : undefined,
    assigned_reviewer_id: params.assigned === 'me' ? user.id : undefined,
    reseller_id: params.reseller,
  };

  // Get all deals for admin overview
  const deals = await dealService.getDeals(user, filters);

  // Calculate comprehensive statistics
  const totalDeals = deals.length;
  const submittedDeals = deals.filter(d => d.status === 'submitted').length;
  const underReviewDeals = deals.filter(d => d.status === 'under_review').length;
  const approvedDeals = deals.filter(d => d.status === 'approved').length;
  const rejectedDeals = deals.filter(d => d.status === 'rejected').length;
  const urgentDeals = deals.filter(d => {
    const submittedDate = new Date(d.submitted_at || '');
    const daysSinceSubmitted = (Date.now() - submittedDate.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceSubmitted > 7; // Deals older than 7 days
  }).length;

  // Calculate total deal value
  const totalValue = deals.reduce((sum, deal) => sum + (deal.estimated_value || 0), 0);
  const approvedValue = deals
    .filter(d => d.status === 'approved')
    .reduce((sum, deal) => sum + (deal.estimated_value || 0), 0);

  return (
    <DashboardLayout user={user} title="All Deals" subtitle="Comprehensive deal management and oversight">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">All Deals</h1>
            <p className="text-gray-600 mt-1">
              Comprehensive overview and management of all deal registrations
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/conflicts">
              <Button variant="outline" className="flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                Conflicts
              </Button>
            </Link>
            <Link href="/admin/deals/new">
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Submit Deal
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <FileText className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Deals</p>
                  <p className="text-2xl font-bold text-gray-900">{totalDeals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Clock className="h-5 w-5 text-yellow-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Submitted</p>
                  <p className="text-2xl font-bold text-gray-900">{submittedDeals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-purple-100 rounded-lg">
                  <Eye className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Under Review</p>
                  <p className="text-2xl font-bold text-gray-900">{underReviewDeals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-gray-900">{approvedDeals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <XCircle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Rejected</p>
                  <p className="text-2xl font-bold text-gray-900">{rejectedDeals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Urgent</p>
                  <p className="text-2xl font-bold text-gray-900">{urgentDeals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-100 rounded-lg">
                  <DollarSign className="h-5 w-5 text-emerald-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Value</p>
                  <p className="text-xl font-bold text-gray-900">£{totalValue.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Urgent Deals Alert */}
        {urgentDeals > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <div>
                  <h3 className="font-medium text-red-900">
                    {urgentDeals} deal{urgentDeals !== 1 ? 's' : ''} require urgent attention
                  </h3>
                  <p className="text-sm text-red-700">
                    These deals have been pending review for more than 7 days
                  </p>
                </div>
                <Link href="/admin/deals?status=submitted,under_review">
                  <Button variant="outline" size="sm" className="ml-auto">
                    Review Now
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filter Deals</CardTitle>
          </CardHeader>
          <CardContent>
            <DealsFilters 
              currentFilters={filters}
              userRole="site_admin"
            />
          </CardContent>
        </Card>

        {/* Deals Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>All Deals</span>
              <div className="flex items-center gap-4">
                <Badge variant="outline">
                  {totalDeals} deal{totalDeals !== 1 ? 's' : ''}
                </Badge>
                <Badge variant="secondary">
                  £{approvedValue.toLocaleString()} approved
                </Badge>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {deals.length > 0 ? (
              <DealsTable 
                deals={deals}
                userRole="site_admin"
                showActions={true}
              />
            ) : (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No deals found
                </h3>
                <p className="text-gray-600 mb-6">
                  {Object.keys(filters).some(key => filters[key as keyof typeof filters])
                    ? "No deals match your current filters. Try adjusting your search criteria."
                    : "No deals have been submitted yet."
                  }
                </p>
                <Link href="/admin/deals/new">
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Submit First Deal
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
