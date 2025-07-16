"use client";

import { DealWithDetails } from "@/lib/services/deal-service";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Eye,
  Edit,
  MoreHorizontal,
  Calendar,
  Building,
  PoundSterling,
  User,
  AlertTriangle,
  Shield
} from "lucide-react";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";

interface DealsTableProps {
  deals: DealWithDetails[];
  userRole: 'reseller' | 'staff' | 'site_admin';
  showActions?: boolean;
}

export function DealsTable({ deals, userRole, showActions = true }: DealsTableProps) {

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatRelativeDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    return formatDistanceToNow(new Date(dateString), { addSuffix: true });
  };

  const getStatusColor = (status: DealWithDetails['status']): string => {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: DealWithDetails['status']): string => {
    switch (status) {
      case 'draft': return '📝';
      case 'submitted': return '📤';
      case 'under_review': return '👀';
      case 'approved': return '✅';
      case 'rejected': return '❌';
      case 'cancelled': return '🚫';
      default: return '❓';
    }
  };

  const formatCurrency = (value: number, currency: string = 'GBP'): string => {
    const symbol = currency === 'GBP' ? '£' : '$';

    if (value >= 1000000) {
      return `${symbol}${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${symbol}${(value / 1000).toFixed(0)}k`;
    } else {
      return `${symbol}${value.toFixed(0)}`;
    }
  };

  const getStatusBadge = (status: DealWithDetails['status']) => {
    const colorClass = getStatusColor(status);
    const icon = getStatusIcon(status);
    
    return (
      <Badge className={`${colorClass} font-medium`}>
        <span className="mr-1">{icon}</span>
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  const getDealUrl = (dealId: string) => {
    switch (userRole) {
      case 'reseller':
        return `/reseller/deals/${dealId}`;
      case 'staff':
        return `/staff/deals/${dealId}`;
      case 'site_admin':
        return `/admin/deals/${dealId}`;
      default:
        return `/deals/${dealId}`;
    }
  };

  const canEdit = (deal: DealWithDetails) => {
    if (userRole === 'reseller') {
      return deal.status === 'draft';
    }
    return userRole === 'site_admin';
  };

  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Deal Name</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Value</TableHead>
            <TableHead>Status</TableHead>
            {userRole !== 'reseller' && <TableHead>Conflicts</TableHead>}
            <TableHead>Expected Close</TableHead>
            {userRole !== 'reseller' && <TableHead>Reseller</TableHead>}
            <TableHead>Submitted</TableHead>
            {showActions && <TableHead className="w-[70px]">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {deals.map((deal) => (
            <TableRow key={deal.id} className="hover:bg-gray-50">
              <TableCell>
                <div className="space-y-1">
                  <Link 
                    href={getDealUrl(deal.id)}
                    className="font-medium text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    {deal.deal_name}
                  </Link>
                  {deal.project_name && (
                    <p className="text-sm text-gray-600">{deal.project_name}</p>
                  )}
                </div>
              </TableCell>
              
              <TableCell>
                <div className="flex items-center gap-2">
                  <Building className="h-4 w-4 text-gray-400" />
                  <div>
                    <p className="font-medium">{deal.end_customer_company}</p>
                    {deal.end_customer_contact_name && (
                      <p className="text-sm text-gray-600">{deal.end_customer_contact_name}</p>
                    )}
                  </div>
                </div>
              </TableCell>
              
              <TableCell>
                <div className="flex items-center gap-1">
                  <PoundSterling className="h-4 w-4 text-gray-400" />
                  <span className="font-medium">
                    {formatCurrency(deal.estimated_value, deal.currency)}
                  </span>
                </div>
              </TableCell>
              
              <TableCell>
                {getStatusBadge(deal.status)}
              </TableCell>

              {userRole !== 'reseller' && (
                <TableCell>
                  {deal.conflict_count && deal.conflict_count > 0 ? (
                    <div className="flex items-center gap-1">
                      <AlertTriangle className={`h-4 w-4 ${deal.has_high_risk_conflicts ? 'text-red-500' : 'text-orange-500'}`} />
                      <Badge
                        variant="outline"
                        className={`text-xs ${deal.has_high_risk_conflicts ? 'border-red-200 text-red-700' : 'border-orange-200 text-orange-700'}`}
                      >
                        {deal.conflict_count} conflict{deal.conflict_count !== 1 ? 's' : ''}
                      </Badge>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span className="text-xs text-green-600">Clear</span>
                    </div>
                  )}
                </TableCell>
              )}

              <TableCell>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-gray-400" />
                  <span className="text-sm">
                    {formatDate(deal.expected_close_date)}
                  </span>
                </div>
              </TableCell>
              
              {userRole !== 'reseller' && (
                <TableCell>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="font-medium">Reseller</p>
                      <p className="text-sm text-gray-600">{deal.reseller?.email || 'Unknown'}</p>
                    </div>
                  </div>
                </TableCell>
              )}
              
              <TableCell>
                <span className="text-sm text-gray-600">
                  {formatRelativeDate(deal.submitted_at)}
                </span>
              </TableCell>
              
              {showActions && (
                <TableCell>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild>
                        <Link href={getDealUrl(deal.id)} className="flex items-center">
                          <Eye className="mr-2 h-4 w-4" />
                          View Details
                        </Link>
                      </DropdownMenuItem>
                      
                      {canEdit(deal) && (
                        <DropdownMenuItem asChild>
                          <Link href={`${getDealUrl(deal.id)}/edit`} className="flex items-center">
                            <Edit className="mr-2 h-4 w-4" />
                            Edit Deal
                          </Link>
                        </DropdownMenuItem>
                      )}
                      
                      {userRole === 'staff' && deal.status === 'submitted' && (
                        <DropdownMenuItem asChild>
                          <Link href={`/staff/deals/${deal.id}/review`} className="flex items-center">
                            <Eye className="mr-2 h-4 w-4" />
                            Review Deal
                          </Link>
                        </DropdownMenuItem>
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      {deals.length === 0 && (
        <div className="text-center py-8 text-gray-500">
          No deals found matching your criteria.
        </div>
      )}
    </div>
  );
}
