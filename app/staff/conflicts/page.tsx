import { redirect } from "next/navigation";
import { UserService } from "@/lib/services/user-service";
import { ConflictDetectionService } from "@/lib/services/conflict-detection-service";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { ConflictsList } from "@/components/admin/conflicts-list";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  AlertTriangle, 
  Shield, 
  CheckCircle, 
  Clock,
  Users,
  TrendingUp,
  FileText
} from "lucide-react";
import Link from "next/link";

export default async function StaffConflictsPage() {
  // Get current user
  const user = await UserService.getCurrentUser();
  if (!user) {
    redirect("/sign-in");
  }

  if (!['staff', 'site_admin'].includes(user.user_role)) {
    redirect("/protected");
  }

  const conflictService = new ConflictDetectionService();
  
  // Get all active conflicts
  const conflicts = await conflictService.getActiveConflicts(user);

  // Calculate summary statistics
  const totalConflicts = conflicts.length;
  const pendingConflicts = conflicts.filter(c => c.resolution_status === 'pending').length;
  const underReviewConflicts = conflicts.filter(c => c.resolution_status === 'under_review').length;
  const highRiskConflicts = conflicts.filter(c => c.confidence_score >= 70).length;
  const mediumRiskConflicts = conflicts.filter(c => c.confidence_score >= 50 && c.confidence_score < 70).length;

  return (
    <DashboardLayout user={user} title="Conflict Resolution" subtitle="Manage deal conflicts and overlaps">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Conflict Resolution</h1>
            <p className="text-gray-600 mt-1">
              Manage and resolve conflicts between competing deal registrations
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/staff/deals">
              <Button variant="outline" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Back to Deals
              </Button>
            </Link>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Conflicts</p>
                  <p className="text-2xl font-bold text-gray-900">{totalConflicts}</p>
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
                  <p className="text-2xl font-bold text-gray-900">{pendingConflicts}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Shield className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Under Review</p>
                  <p className="text-2xl font-bold text-gray-900">{underReviewConflicts}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 rounded-lg">
                  <TrendingUp className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">High Risk</p>
                  <p className="text-2xl font-bold text-gray-900">{highRiskConflicts}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <Users className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Medium Risk</p>
                  <p className="text-2xl font-bold text-gray-900">{mediumRiskConflicts}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* High Priority Alert */}
        {highRiskConflicts > 0 && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <div>
                  <h3 className="font-medium text-red-900">
                    {highRiskConflicts} high-risk conflict{highRiskConflicts !== 1 ? 's' : ''} require immediate attention
                  </h3>
                  <p className="text-sm text-red-700">
                    These conflicts have high confidence scores and may represent genuine overlaps
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Conflicts List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Active Conflicts</span>
              <Badge variant="outline">
                {totalConflicts} conflict{totalConflicts !== 1 ? 's' : ''}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {conflicts.length > 0 ? (
              <ConflictsList 
                conflicts={conflicts}
                userRole={user.user_role}
              />
            ) : (
              <div className="text-center py-12">
                <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No active conflicts
                </h3>
                <p className="text-gray-600">
                  All deal registrations are currently conflict-free. The system will automatically detect any new conflicts as deals are submitted.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Information Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Conflict Detection Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">How Conflicts Are Detected</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• <strong>Customer Match:</strong> Same end customer company name</li>
                <li>• <strong>Geographic Overlap:</strong> Same postcode area</li>
                <li>• <strong>Similar Deal Names:</strong> High similarity in project names</li>
                <li>• <strong>Value Proximity:</strong> Deal values within 20% of each other</li>
                <li>• <strong>Timeline Overlap:</strong> Expected close dates within 30 days</li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Risk Levels</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge className="bg-red-100 text-red-800">High Risk</Badge>
                  <span className="text-gray-600">70%+ confidence</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-orange-100 text-orange-800">Medium Risk</Badge>
                  <span className="text-gray-600">50-69% confidence</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className="bg-yellow-100 text-yellow-800">Low Risk</Badge>
                  <span className="text-gray-600">30-49% confidence</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
