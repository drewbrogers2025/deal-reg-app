
import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { DealService } from "@/lib/services/deal-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { DealsTable } from "@/components/deals/deals-table";
import { DealsFilters } from "@/components/deals/deals-filters";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, FileText, Clock, CheckCircle, XCircle } from "lucide-react";
import Link from "next/link";

interface SearchParams {
  status?: string;
  search?: string;
  date_from?: string;
  date_to?: string;
  min_value?: string;
  max_value?: string;
}

export default async function ResellerDealsPage({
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

  if (user.user_role !== 'reseller') {
    redirect("/protected");
  }

  // Parse filters from search params
  const filters = {
    status: params.status ? params.status.split(',') : undefined,
    search: params.search,
    date_from: params.date_from,
    date_to: params.date_to,
    min_value: params.min_value ? parseInt(params.min_value) : undefined,
    max_value: params.max_value ? parseInt(params.max_value) : undefined,
  };

  // Get deals for this reseller
  const deals = await dealService.getDeals(user, filters);

  // Calculate summary statistics
  const totalDeals = deals.length;
  const pendingDeals = deals.filter(d => ['submitted', 'under_review'].includes(d.status)).length;
  const approvedDeals = deals.filter(d => d.status === 'approved').length;
  const rejectedDeals = deals.filter(d => d.status === 'rejected').length;
  const totalValue = deals.reduce((sum, deal) => sum + (deal.estimated_value || 0), 0);

  return (
    <DashboardLayout user={user} title="My Deals" subtitle="Manage and track your deal registrations">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My Deals</h1>
            <p className="text-gray-600 mt-1">
              Manage and track your deal registrations
            </p>
          </div>
          <Link href="/reseller/deals/new">
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Register New Deal
            </Button>
          </Link>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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
                  <p className="text-sm text-gray-600">Pending</p>
                  <p className="text-2xl font-bold text-gray-900">{pendingDeals}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-600" />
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
                <div className="p-2 bg-purple-100 rounded-lg">
                  <FileText className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Value</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {dealService.formatCurrency(totalValue)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle>Filter Deals</CardTitle>
          </CardHeader>
          <CardContent>
            <DealsFilters 
              currentFilters={filters}
              userRole="reseller"
            />
          </CardContent>
        </Card>

        {/* Deals Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Deal Registrations</span>
              <Badge variant="outline">
                {totalDeals} deal{totalDeals !== 1 ? 's' : ''}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {deals.length > 0 ? (
              <DealsTable 
                deals={deals}
                userRole="reseller"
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
                    : "You haven't registered any deals yet. Get started by registering your first deal."
                  }
                </p>
                {!Object.keys(filters).some(key => filters[key as keyof typeof filters]) && (
                  <Link href="/reseller/deals/new">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Register Your First Deal
                    </Button>
                  </Link>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
