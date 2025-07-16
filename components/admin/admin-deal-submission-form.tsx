"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  Building,
  Users,
  AlertCircle,
  CheckCircle,
  Shield
} from "lucide-react";
import { User as UserType } from "@/lib/types/database";

interface ProductPricing {
  id: string;
  standard_price: number;
  volume_price?: number;
  deal_reg_price?: number;
  currency: string;
  effective_date: string;
  end_date?: string;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  manufacturer?: string;
  specifications?: Record<string, unknown>;
  status: string;
  pricing: ProductPricing[];
}

interface Reseller {
  id: string;
  email: string;
  profile: Array<{
    company_name: string;
    first_name: string;
    last_name: string;
    phone?: string;
    address?: string;
  }>;
}

interface AdminDealSubmissionFormProps {
  products: Product[];
  resellers: Reseller[];
  currentUser: UserType;
}

export function AdminDealSubmissionForm({
  resellers
}: AdminDealSubmissionFormProps) {
  const [selectedReseller, setSelectedReseller] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedReseller) {
      alert("Please select a reseller to submit this deal on behalf of.");
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      // TODO: Implement deal submission logic with reseller proxy
      // This will need to be implemented when we update the DealService
      
      console.log("Submitting deal for reseller:", selectedReseller);
      
      // Simulate submission for now
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setSubmitStatus('success');
    } catch (error) {
      console.error('Error submitting deal:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedResellerData = resellers.find(r => r.id === selectedReseller);

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-blue-200 bg-blue-50">
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <Shield className="h-5 w-5 text-blue-600" />
            <div>
              <h3 className="font-medium text-blue-900">
                Admin Deal Submission
              </h3>
              <p className="text-sm text-blue-700">
                You are submitting this deal on behalf of a reseller. The deal will be assigned to the selected reseller.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reseller Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Select Reseller
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="reseller">Reseller *</Label>
            <Select value={selectedReseller} onValueChange={setSelectedReseller}>
              <SelectTrigger>
                <SelectValue placeholder="Select a reseller to submit this deal for..." />
              </SelectTrigger>
              <SelectContent>
                {resellers.map((reseller) => (
                  <SelectItem key={reseller.id} value={reseller.id}>
                    <div className="flex flex-col">
                      <span className="font-medium">
                        {reseller.profile?.[0]?.company_name || reseller.email}
                      </span>
                      <span className="text-sm text-gray-500">
                        {reseller.profile?.[0]?.first_name && reseller.profile?.[0]?.last_name
                          ? `${reseller.profile[0].first_name} ${reseller.profile[0].last_name} - ${reseller.email}`
                          : reseller.email
                        }
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedResellerData && (
            <Card className="border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Building className="h-5 w-5 text-green-600" />
                  <div>
                    <h4 className="font-medium text-green-900">
                      Selected Reseller: {selectedResellerData.profile?.[0]?.company_name || 'Unknown Company'}
                    </h4>
                    <p className="text-sm text-green-700">
                      Contact: {selectedResellerData.profile?.[0]?.first_name} {selectedResellerData.profile?.[0]?.last_name} ({selectedResellerData.email})
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      {/* Deal Form Placeholder */}
      <Card>
        <CardHeader>
          <CardTitle>Deal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-yellow-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Deal Form Coming Soon
            </h3>
            <p className="text-gray-600 mb-6">
              The full deal submission form will be implemented in the next phase. 
              This will include all the same fields as the reseller form, but with the selected reseller as the deal owner.
            </p>
            <div className="text-sm text-gray-500 space-y-1">
              <p>• Deal name and description</p>
              <p>• Customer information</p>
              <p>• Product selection and quantities</p>
              <p>• Pricing and value calculations</p>
              <p>• Eligibility verification</p>
              <p>• Supporting documentation upload</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {selectedReseller 
                ? `Ready to submit deal for ${selectedResellerData?.profile?.[0]?.company_name || 'selected reseller'}`
                : "Please select a reseller to continue"
              }
            </div>
            <Button 
              onClick={handleSubmit}
              disabled={!selectedReseller || isSubmitting}
              className="flex items-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Submitting...
                </>
              ) : submitStatus === 'success' ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Submitted
                </>
              ) : (
                <>
                  <Shield className="h-4 w-4" />
                  Submit Deal (Proxy)
                </>
              )}
            </Button>
          </div>

          {submitStatus === 'success' && (
            <div className="mt-4 p-3 bg-green-100 border border-green-200 rounded-md">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span className="text-sm text-green-800">
                  Deal submitted successfully on behalf of {selectedResellerData?.profile?.[0]?.company_name}
                </span>
              </div>
            </div>
          )}

          {submitStatus === 'error' && (
            <div className="mt-4 p-3 bg-red-100 border border-red-200 rounded-md">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <span className="text-sm text-red-800">
                  Error submitting deal. Please try again.
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
