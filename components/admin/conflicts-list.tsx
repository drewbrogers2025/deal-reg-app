"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  AlertTriangle,
  Building,
  PoundSterling,
  Users,
  Eye,
  CheckCircle,
  XCircle,
  Clock
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface ConflictData {
  id: string;
  primary_deal_id: string;
  conflicting_deal_id: string;
  conflict_type: string;
  confidence_score: number;
  match_criteria: {
    reasons: string[];
    detected_by: string;
  };
  resolution_status: string;
  created_at: string;
  primary_deal: {
    deal_name: string;
    reseller_id: string;
    end_customer_company: string;
    estimated_value: number;
    reseller: {
      profile: Array<{
        company_name: string;
      }>;
    };
  };
  conflicting_deal: {
    deal_name: string;
    reseller_id: string;
    end_customer_company: string;
    estimated_value: number;
    reseller: {
      profile: Array<{
        company_name: string;
      }>;
    };
  };
}

interface ConflictsListProps {
  conflicts: ConflictData[];
  userRole: string;
}

export function ConflictsList({ conflicts, userRole }: ConflictsListProps) {
  const formatCurrency = (value: number): string => {
    if (value >= 1000000) {
      return `£${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `£${(value / 1000).toFixed(0)}k`;
    } else {
      return `£${value.toFixed(0)}`;
    }
  };

  const getRiskLevel = (score: number): { level: string; color: string } => {
    if (score >= 70) return { level: 'High Risk', color: 'bg-red-100 text-red-800' };
    if (score >= 50) return { level: 'Medium Risk', color: 'bg-orange-100 text-orange-800' };
    return { level: 'Low Risk', color: 'bg-yellow-100 text-yellow-800' };
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return <Badge className="bg-yellow-100 text-yellow-800"><Clock className="h-3 w-3 mr-1" />Pending</Badge>;
      case 'under_review':
        return <Badge className="bg-blue-100 text-blue-800"><Eye className="h-3 w-3 mr-1" />Under Review</Badge>;
      case 'resolved_winner_selected':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Resolved</Badge>;
      case 'resolved_both_approved':
        return <Badge className="bg-green-100 text-green-800"><CheckCircle className="h-3 w-3 mr-1" />Both Approved</Badge>;
      case 'resolved_both_rejected':
        return <Badge className="bg-red-100 text-red-800"><XCircle className="h-3 w-3 mr-1" />Both Rejected</Badge>;
      case 'dismissed':
        return <Badge className="bg-gray-100 text-gray-800"><XCircle className="h-3 w-3 mr-1" />Dismissed</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (conflicts.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No conflicts found.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {conflicts.map((conflict) => {
        const riskLevel = getRiskLevel(conflict.confidence_score);
        
        return (
          <Card key={conflict.id} className="border-l-4 border-l-red-400">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <div>
                    <CardTitle className="text-lg">Deal Conflict Detected</CardTitle>
                    <p className="text-sm text-gray-600">
                      Detected {formatDistanceToNow(new Date(conflict.created_at), { addSuffix: true })}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={riskLevel.color}>
                    {riskLevel.level} ({conflict.confidence_score}%)
                  </Badge>
                  {getStatusBadge(conflict.resolution_status)}
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-4">
              {/* Conflict Reasons */}
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Conflict Reasons</h4>
                <div className="flex flex-wrap gap-2">
                  {conflict.match_criteria.reasons.map((reason, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {reason}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Deal Comparison */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Primary Deal */}
                <div className="border rounded-lg p-4 bg-blue-50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-blue-900">Deal A</h4>
                    <Link href={`/admin/deals/${conflict.primary_deal_id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </Link>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Deal Name:</span>
                      <p className="text-gray-700">{conflict.primary_deal.deal_name}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">Customer:</span>
                      <span className="text-gray-700">{conflict.primary_deal.end_customer_company}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <PoundSterling className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">Value:</span>
                      <span className="text-gray-700">{formatCurrency(conflict.primary_deal.estimated_value)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">Reseller:</span>
                      <span className="text-gray-700">
                        {conflict.primary_deal.reseller?.profile?.[0]?.company_name || 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Conflicting Deal */}
                <div className="border rounded-lg p-4 bg-red-50">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-red-900">Deal B</h4>
                    <Link href={`/admin/deals/${conflict.conflicting_deal_id}`}>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                    </Link>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div>
                      <span className="font-medium">Deal Name:</span>
                      <p className="text-gray-700">{conflict.conflicting_deal.deal_name}</p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Building className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">Customer:</span>
                      <span className="text-gray-700">{conflict.conflicting_deal.end_customer_company}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <PoundSterling className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">Value:</span>
                      <span className="text-gray-700">{formatCurrency(conflict.conflicting_deal.estimated_value)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">Reseller:</span>
                      <span className="text-gray-700">
                        {conflict.conflicting_deal.reseller?.profile?.[0]?.company_name || 'Unknown'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              {conflict.resolution_status === 'pending' && userRole !== 'reseller' && (
                <div className="flex gap-3 pt-3 border-t">
                  <Link href={`/admin/conflicts/${conflict.id}/resolve`}>
                    <Button className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4" />
                      Resolve Conflict
                    </Button>
                  </Link>
                  <Button variant="outline" className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Mark Under Review
                  </Button>
                  <Button variant="outline" className="flex items-center gap-2">
                    <XCircle className="h-4 w-4" />
                    Dismiss
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
