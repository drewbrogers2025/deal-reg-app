"use client";

import { DealWithDetails } from "@/lib/services/deal-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Building,
  Mail,
  Phone,
  MapPin,
  FileText,
  Package,
  Shield,
  Flag,
  Download,
  Eye
} from "lucide-react";

interface DealDetailsViewProps {
  deal: DealWithDetails;
  userRole: 'reseller' | 'staff' | 'site_admin';
}

export function DealDetailsView({ deal }: DealDetailsViewProps) {
  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const formatCurrency = (value: number, currency: string = 'GBP') => {
    const symbol = currency === 'GBP' ? '£' : '$';
    return `${symbol}${value.toLocaleString()}`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left Column */}
      <div className="space-y-6">
        {/* Deal Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Deal Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Deal Name</label>
              <p className="text-gray-900 font-medium">{deal.deal_name}</p>
            </div>
            
            {deal.description && (
              <div>
                <label className="text-sm font-medium text-gray-600">Description</label>
                <p className="text-gray-900">{deal.description}</p>
              </div>
            )}
            
            {deal.project_name && (
              <div>
                <label className="text-sm font-medium text-gray-600">Project Name</label>
                <p className="text-gray-900">{deal.project_name}</p>
              </div>
            )}
            
            {deal.project_description && (
              <div>
                <label className="text-sm font-medium text-gray-600">Project Description</label>
                <p className="text-gray-900">{deal.project_description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Expected Close Date</label>
                <p className="text-gray-900">{formatDate(deal.expected_close_date)}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-600">Expected Install Date</label>
                <p className="text-gray-900">{formatDate(deal.expected_install_date)}</p>
              </div>
            </div>

            {(deal.is_government_tender || deal.is_open_procurement) && (
              <div className="border-t pt-4">
                <label className="text-sm font-medium text-gray-600">Government/Tender Flags</label>
                <div className="flex gap-2 mt-1">
                  {deal.is_government_tender && (
                    <Badge variant="outline" className="text-blue-600">
                      <Flag className="h-3 w-3 mr-1" />
                      Government Tender
                    </Badge>
                  )}
                  {deal.is_open_procurement && (
                    <Badge variant="outline" className="text-purple-600">
                      <Flag className="h-3 w-3 mr-1" />
                      Open Procurement
                    </Badge>
                  )}
                </div>
                {deal.tender_reference && (
                  <p className="text-sm text-gray-600 mt-1">
                    Reference: {deal.tender_reference}
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Customer Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="h-5 w-5" />
              End Customer Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-600">Company</label>
              <p className="text-gray-900 font-medium">{deal.end_customer_company}</p>
            </div>
            
            {deal.end_customer_contact_name && (
              <div>
                <label className="text-sm font-medium text-gray-600">Contact Name</label>
                <p className="text-gray-900">{deal.end_customer_contact_name}</p>
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {deal.end_customer_email && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Email</label>
                  <p className="text-gray-900 flex items-center gap-2">
                    <Mail className="h-4 w-4 text-gray-400" />
                    {deal.end_customer_email}
                  </p>
                </div>
              )}
              
              {deal.end_customer_phone && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Phone</label>
                  <p className="text-gray-900 flex items-center gap-2">
                    <Phone className="h-4 w-4 text-gray-400" />
                    {deal.end_customer_phone}
                  </p>
                </div>
              )}
            </div>
            
            <div>
              <label className="text-sm font-medium text-gray-600">Address</label>
              <p className="text-gray-900 flex items-start gap-2">
                <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                <span>
                  {deal.end_customer_address}<br />
                  {deal.end_customer_postcode}, {deal.end_customer_country}
                </span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right Column */}
      <div className="space-y-6">
        {/* Products */}
        {deal.products && deal.products.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Products ({deal.products.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {deal.products.map((product, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {product.product?.name || 'Unknown Product'}
                        </h4>
                        <p className="text-sm text-gray-600">
                          SKU: {product.product?.sku || 'N/A'}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {product.pricing_tier.replace('_', ' ').toUpperCase()}
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Quantity:</span>
                        <p className="font-medium">{product.quantity}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Unit Price:</span>
                        <p className="font-medium">{formatCurrency(product.unit_price)}</p>
                      </div>
                      <div>
                        <span className="text-gray-600">Total:</span>
                        <p className="font-medium">{formatCurrency(product.total_price)}</p>
                      </div>
                    </div>
                    
                    {product.discount_percent > 0 && (
                      <div className="mt-2">
                        <Badge variant="outline" className="text-green-600">
                          {product.discount_percent}% discount applied
                        </Badge>
                      </div>
                    )}
                  </div>
                ))}
                
                <div className="border-t pt-4">
                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">Total Deal Value:</span>
                    <span className="text-xl font-bold text-gray-900">
                      {formatCurrency(deal.estimated_value, deal.currency)}
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Eligibility Information */}
        {deal.eligibility_criteria && deal.eligibility_criteria.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Deal Registration Eligibility
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-600">Eligibility Criteria</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {deal.eligibility_criteria.map((criterion, index) => (
                    <Badge key={index} variant="outline" className="text-blue-600">
                      {criterion}
                    </Badge>
                  ))}
                </div>
              </div>
              
              {deal.eligibility_details && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Additional Details</label>
                  <p className="text-gray-900 mt-1">{deal.eligibility_details}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Supporting Documents */}
        {deal.attachments && deal.attachments.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Supporting Documents ({deal.attachments.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {deal.attachments.map((attachment) => (
                  <div key={attachment.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <div>
                        <p className="font-medium text-gray-900">{attachment.original_filename}</p>
                        <p className="text-sm text-gray-600">
                          {formatFileSize(attachment.file_size)} • {attachment.category}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
