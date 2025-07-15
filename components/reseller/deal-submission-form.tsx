"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  FileText,
  Building,
  Package,
  PoundSterling,
  Trash2,
  AlertCircle,
  CheckCircle,
  Upload,
  FileCheck,
  Shield
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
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

interface DealProduct {
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  pricing_tier: 'standard' | 'volume' | 'deal_registration';
  discount_percent: number;
}

interface DealSubmissionFormProps {
  products: Product[];
  currentUser: UserType;
}

export function DealSubmissionForm({ products, currentUser }: DealSubmissionFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Deal information
  const [dealData, setDealData] = useState({
    deal_name: '',
    description: '',
    project_name: '',
    expected_close_date: '',
    expected_install_date: '',
    project_description: '',
    project_timeline: '',
    is_government_tender: false,
    is_open_procurement: false,
    tender_reference: '',
  });

  // End customer information
  const [customerData, setCustomerData] = useState({
    end_customer_company: '',
    end_customer_contact_name: '',
    end_customer_email: '',
    end_customer_phone: '',
    end_customer_address: '',
    end_customer_postcode: '',
    end_customer_country: 'UK',
  });

  // Competitive information
  const [competitiveData] = useState({
    competitors: [] as string[],
    current_solution: '',
    decision_factors: [] as string[],
  });

  // Selected products
  const [selectedProducts, setSelectedProducts] = useState<DealProduct[]>([]);

  // Deal registration eligibility
  const [eligibilityData, setEligibilityData] = useState({
    eligibility_criteria: [] as string[],
    eligibility_details: '',
    supporting_documents: [] as File[],
  });

  const formatPrice = (price: number, currency: string = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const getCurrentPricing = (product: Product): ProductPricing | null => {
    if (!product.pricing || product.pricing.length === 0) return null;
    
    // Get the most recent pricing
    return product.pricing.find(p => 
      new Date(p.effective_date) <= new Date() && 
      (!p.end_date || new Date(p.end_date) >= new Date())
    ) || product.pricing[0];
  };

  const calculatePrice = (product: Product, quantity: number) => {
    const pricing = getCurrentPricing(product);
    if (!pricing) return {
      unit_price: 0,
      total_price: 0,
      discount_percent: 0,
      pricing_tier: 'standard' as const,
      deal_reg_available: false,
      deal_reg_price: 0,
      deal_reg_savings: 0
    };

    // Determine pricing tier based on quantity
    let unit_price = pricing.standard_price;
    let pricing_tier: 'standard' | 'volume' | 'deal_registration' = 'standard';
    let discount_percent = 0;

    // Volume pricing for 10+ units
    if (quantity >= 10 && pricing.volume_price) {
      unit_price = pricing.volume_price;
      pricing_tier = 'volume';
      discount_percent = ((pricing.standard_price - pricing.volume_price) / pricing.standard_price) * 100;
    }

    // Calculate deal reg potential savings
    const deal_reg_available = !!pricing.deal_reg_price;
    const deal_reg_price = pricing.deal_reg_price || 0;
    const deal_reg_savings = deal_reg_available
      ? ((unit_price - deal_reg_price) / unit_price) * 100
      : 0;

    return {
      unit_price,
      total_price: unit_price * quantity,
      discount_percent: Math.round(discount_percent * 10) / 10,
      pricing_tier,
      deal_reg_available,
      deal_reg_price,
      deal_reg_savings: Math.round(deal_reg_savings * 10) / 10,
    };
  };

  const addProduct = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    // Check if product already added
    if (selectedProducts.find(p => p.product_id === productId)) {
      setError('Product already added to this deal');
      return;
    }

    const pricing = calculatePrice(product, 1);

    const newProduct: DealProduct = {
      product_id: productId,
      quantity: 1,
      unit_price: pricing.unit_price,
      total_price: pricing.total_price,
      pricing_tier: pricing.pricing_tier,
      discount_percent: pricing.discount_percent,
    };

    setSelectedProducts([...selectedProducts, newProduct]);
    setError(null);
  };

  const updateProductQuantity = (index: number, quantity: number) => {
    if (quantity < 1) return;

    const updated = [...selectedProducts];
    const product = products.find(p => p.id === updated[index].product_id);
    if (!product) return;

    const pricing = calculatePrice(product, quantity);
    updated[index] = {
      ...updated[index],
      quantity,
      unit_price: pricing.unit_price,
      total_price: pricing.total_price,
      pricing_tier: pricing.pricing_tier,
      discount_percent: pricing.discount_percent,
    };

    setSelectedProducts(updated);
  };



  const removeProduct = (index: number) => {
    const updated = selectedProducts.filter((_, i) => i !== index);
    setSelectedProducts(updated);
  };

  const handleEligibilityChange = (criterion: string, checked: boolean) => {
    setEligibilityData(prev => ({
      ...prev,
      eligibility_criteria: checked
        ? [...prev.eligibility_criteria, criterion]
        : prev.eligibility_criteria.filter(c => c !== criterion)
    }));
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setEligibilityData(prev => ({
      ...prev,
      supporting_documents: [...prev.supporting_documents, ...files]
    }));
  };

  const removeFile = (index: number) => {
    setEligibilityData(prev => ({
      ...prev,
      supporting_documents: prev.supporting_documents.filter((_, i) => i !== index)
    }));
  };

  const getTotalValue = () => {
    return selectedProducts.reduce((sum, product) => sum + product.total_price, 0);
  };

  const validateForm = () => {
    if (!dealData.deal_name.trim()) return "Deal name is required";
    if (!customerData.end_customer_company.trim()) return "End customer company is required";
    if (!customerData.end_customer_address.trim()) return "End customer address is required";
    if (!customerData.end_customer_postcode.trim()) return "End customer postcode is required";
    if (selectedProducts.length === 0) return "At least one product must be selected";
    if (eligibilityData.eligibility_criteria.length === 0) return "At least one eligibility criterion must be selected";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      
      // Create the deal
      const dealPayload = {
        reseller_id: currentUser.id,
        submitted_by_id: currentUser.id,
        deal_name: dealData.deal_name.trim(),
        description: dealData.description.trim() || null,
        estimated_value: getTotalValue(),
        currency: 'GBP',
        expected_close_date: dealData.expected_close_date || null,
        expected_install_date: dealData.expected_install_date || null,
        end_customer_company: customerData.end_customer_company.trim(),
        end_customer_contact_name: customerData.end_customer_contact_name.trim() || null,
        end_customer_email: customerData.end_customer_email.trim() || null,
        end_customer_phone: customerData.end_customer_phone.trim() || null,
        end_customer_address: customerData.end_customer_address.trim(),
        end_customer_postcode: customerData.end_customer_postcode.trim().toUpperCase(),
        end_customer_country: customerData.end_customer_country,
        project_name: dealData.project_name.trim() || null,
        project_description: dealData.project_description.trim() || null,
        project_timeline: dealData.project_timeline.trim() || null,
        competitors: competitiveData.competitors.filter(c => c.trim()),
        current_solution: competitiveData.current_solution.trim() || null,
        decision_factors: competitiveData.decision_factors.filter(f => f.trim()),
        is_government_tender: dealData.is_government_tender,
        is_open_procurement: dealData.is_open_procurement,
        tender_reference: dealData.tender_reference.trim() || null,
        eligibility_criteria: eligibilityData.eligibility_criteria,
        eligibility_details: eligibilityData.eligibility_details.trim() || null,
        priority: null, // Set to null since we removed priority from the form
        status: 'submitted' as const,
        submitted_at: new Date().toISOString(),
      };

      const { data: deal, error: dealError } = await supabase
        .from('deals')
        .insert(dealPayload)
        .select()
        .single();

      if (dealError) throw dealError;

      // Add products to the deal
      const dealProductsPayload = selectedProducts.map(product => ({
        deal_id: deal.id,
        product_id: product.product_id,
        quantity: product.quantity,
        unit_price: product.unit_price,
        total_price: product.total_price,
        pricing_tier: product.pricing_tier,
        discount_percent: product.discount_percent,
      }));

      const { error: productsError } = await supabase
        .from('deal_products')
        .insert(dealProductsPayload);

      if (productsError) throw productsError;

      // Upload supporting documents if any
      if (eligibilityData.supporting_documents.length > 0) {
        for (const file of eligibilityData.supporting_documents) {
          try {
            // Upload file to Supabase storage
            const fileExt = file.name.split('.').pop();
            const fileName = `${deal.id}/${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
              .from('deal-attachments')
              .upload(fileName, file);

            if (uploadError) {
              console.error('File upload error:', uploadError);
              // Continue with other files even if one fails
              continue;
            }

            // Create attachment record
            const { error: attachmentError } = await supabase
              .from('deal_attachments')
              .insert({
                deal_id: deal.id,
                filename: fileName,
                original_filename: file.name,
                file_size: file.size,
                mime_type: file.type,
                storage_path: fileName,
                category: 'proof_of_eligibility',
                description: 'Supporting evidence for deal registration eligibility',
                uploaded_by: currentUser.id,
              });

            if (attachmentError) {
              console.error('Attachment record error:', attachmentError);
            }
          } catch (fileError) {
            console.error('Error processing file:', file.name, fileError);
            // Continue with other files
          }
        }
      }

      setSuccess(true);

      // Redirect to deal details after a short delay
      setTimeout(() => {
        window.location.href = `/reseller/deals/${deal.id}`;
      }, 2000);

    } catch (err) {
      console.error('Error submitting deal:', err);
      setError(err instanceof Error ? err.message : 'Failed to submit deal');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Deal Submitted Successfully!</h2>
          <p className="text-slate-600 mb-4">
            Your deal registration has been submitted and is now under review.
          </p>
          <p className="text-sm text-slate-500">
            You will be redirected to the deal details page shortly...
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Error Display */}
      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="h-5 w-5 text-red-600" />
          <span className="text-red-800">{error}</span>
        </div>
      )}

      {/* Deal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Deal Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="deal_name">Deal Name *</Label>
              <Input
                id="deal_name"
                placeholder="e.g., Acme Corp Microsoft 365 Migration"
                value={dealData.deal_name}
                onChange={(e) => setDealData(prev => ({ ...prev, deal_name: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="project_name">Project Name</Label>
              <Input
                id="project_name"
                placeholder="e.g., Digital Transformation Initiative"
                value={dealData.project_name}
                onChange={(e) => setDealData(prev => ({ ...prev, project_name: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Deal Description</Label>
            <Textarea
              id="description"
              placeholder="Brief description of the deal opportunity..."
              value={dealData.description}
              onChange={(e) => setDealData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="expected_close_date">Expected Close Date</Label>
              <Input
                id="expected_close_date"
                type="date"
                value={dealData.expected_close_date}
                onChange={(e) => setDealData(prev => ({ ...prev, expected_close_date: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="expected_install_date">Expected Install Date</Label>
              <Input
                id="expected_install_date"
                type="date"
                value={dealData.expected_install_date}
                onChange={(e) => setDealData(prev => ({ ...prev, expected_install_date: e.target.value }))}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* End Customer Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5" />
            End Customer Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="end_customer_company">Company Name *</Label>
              <Input
                id="end_customer_company"
                placeholder="e.g., Acme Corporation Ltd"
                value={customerData.end_customer_company}
                onChange={(e) => setCustomerData(prev => ({ ...prev, end_customer_company: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_customer_contact_name">Contact Name</Label>
              <Input
                id="end_customer_contact_name"
                placeholder="e.g., John Smith"
                value={customerData.end_customer_contact_name}
                onChange={(e) => setCustomerData(prev => ({ ...prev, end_customer_contact_name: e.target.value }))}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="end_customer_email">Contact Email</Label>
              <Input
                id="end_customer_email"
                type="email"
                placeholder="john.smith@acme.com"
                value={customerData.end_customer_email}
                onChange={(e) => setCustomerData(prev => ({ ...prev, end_customer_email: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_customer_phone">Contact Phone</Label>
              <Input
                id="end_customer_phone"
                placeholder="+44 20 1234 5678"
                value={customerData.end_customer_phone}
                onChange={(e) => setCustomerData(prev => ({ ...prev, end_customer_phone: e.target.value }))}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="end_customer_address">Address *</Label>
            <Textarea
              id="end_customer_address"
              placeholder="123 Business Street, London"
              value={customerData.end_customer_address}
              onChange={(e) => setCustomerData(prev => ({ ...prev, end_customer_address: e.target.value }))}
              rows={2}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="end_customer_postcode">Postcode *</Label>
              <Input
                id="end_customer_postcode"
                placeholder="SW1A 1AA"
                value={customerData.end_customer_postcode}
                onChange={(e) => setCustomerData(prev => ({ ...prev, end_customer_postcode: e.target.value.toUpperCase() }))}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="end_customer_country">Country</Label>
              <Select value={customerData.end_customer_country} onValueChange={(value) => setCustomerData(prev => ({ ...prev, end_customer_country: value }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="UK">United Kingdom</SelectItem>
                  <SelectItem value="IE">Ireland</SelectItem>
                  <SelectItem value="FR">France</SelectItem>
                  <SelectItem value="DE">Germany</SelectItem>
                  <SelectItem value="NL">Netherlands</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Product Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Products & Pricing
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Add Product */}
          <div className="space-y-2">
            <Label>Add Product</Label>
            <Select onValueChange={addProduct}>
              <SelectTrigger>
                <SelectValue placeholder="Select a product to add..." />
              </SelectTrigger>
              <SelectContent>
                {products.map((product) => {
                  const pricing = getCurrentPricing(product);
                  return (
                    <SelectItem key={product.id} value={product.id}>
                      <div className="flex items-center justify-between w-full">
                        <span>{product.name}</span>
                        {pricing && (
                          <span className="text-sm text-slate-500 ml-2">
                            {formatPrice(pricing.deal_reg_price || pricing.standard_price, pricing.currency)}
                          </span>
                        )}
                      </div>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>

          {/* Selected Products */}
          {selectedProducts.length > 0 && (
            <div className="space-y-3">
              <h4 className="font-medium text-slate-900">Selected Products</h4>
              {selectedProducts.map((dealProduct, index) => {
                const product = products.find(p => p.id === dealProduct.product_id);
                if (!product) return null;

                return (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h5 className="font-medium text-slate-900">{product.name}</h5>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline">{product.sku}</Badge>
                          {product.category && <Badge variant="outline">{product.category}</Badge>}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeProduct(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label>Quantity</Label>
                        <Input
                          type="number"
                          min="1"
                          value={dealProduct.quantity}
                          onChange={(e) => updateProductQuantity(index, parseInt(e.target.value) || 1)}
                        />
                        <p className="text-xs text-slate-500">
                          {dealProduct.quantity < 10 ? 'Standard pricing (1-9 units)' : 'Volume pricing (10+ units)'}
                        </p>
                      </div>

                      <div className="space-y-2">
                        <Label>Current Price</Label>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <PoundSterling className="h-4 w-4 text-slate-500" />
                            <span className="font-medium">{formatPrice(dealProduct.unit_price)}</span>
                            <Badge variant="outline" className={
                              dealProduct.pricing_tier === 'volume' ? 'text-purple-600' : 'text-blue-600'
                            }>
                              {dealProduct.pricing_tier === 'volume' ? 'Volume' : 'Standard'}
                            </Badge>
                          </div>
                          {dealProduct.discount_percent > 0 && (
                            <p className="text-xs text-green-600">
                              {dealProduct.discount_percent}% volume discount applied
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label>Total Price</Label>
                        <div className="flex items-center gap-2">
                          <PoundSterling className="h-4 w-4 text-slate-500" />
                          <span className="font-bold text-lg">{formatPrice(dealProduct.total_price)}</span>
                        </div>
                      </div>
                    </div>

                    {/* Deal Registration Pricing Info */}
                    {(() => {
                      const product = products.find(p => p.id === dealProduct.product_id);
                      const pricing = calculatePrice(product!, dealProduct.quantity);

                      if (pricing.deal_reg_available) {
                        return (
                          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                            <div className="flex items-start gap-2">
                              <AlertCircle className="h-4 w-4 text-amber-600 mt-0.5" />
                              <div className="flex-1">
                                <h6 className="font-medium text-amber-900">Deal Registration Pricing Available</h6>
                                <div className="flex items-center gap-4 mt-1 text-sm">
                                  <span className="text-amber-700">
                                    Deal Reg Price: <span className="line-through">{formatPrice(pricing.deal_reg_price)}</span>
                                  </span>
                                  <Badge variant="outline" className="text-amber-700">
                                    Additional {pricing.deal_reg_savings}% savings
                                  </Badge>
                                </div>
                                <p className="text-xs text-amber-600 mt-1">
                                  Deal registration pricing pending approval after submission
                                </p>
                              </div>
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })()}
                  </div>
                );
              })}

              {/* Total Value */}
              <div className="border-t pt-4">
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>Total Deal Value:</span>
                  <div className="flex items-center gap-2">
                    <PoundSterling className="h-5 w-5" />
                    <span>{formatPrice(getTotalValue())}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Deal Registration Eligibility */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Deal Registration Eligibility
          </CardTitle>
          <p className="text-sm text-slate-600">
            Please select all applicable criteria that demonstrate your eligibility for this deal registration
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Eligibility Criteria */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Eligibility Criteria *</Label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                'Arranged a product demonstration',
                'Incumbent supplier',
                'Tender response',
                'Submitted as preferred vendor to client'
              ].map((criterion) => (
                <div key={criterion} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id={criterion}
                    checked={eligibilityData.eligibility_criteria.includes(criterion)}
                    onChange={(e) => handleEligibilityChange(criterion, e.target.checked)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <Label htmlFor={criterion} className="text-sm font-normal cursor-pointer">
                    {criterion}
                  </Label>
                </div>
              ))}
            </div>
          </div>

          {/* Additional Details */}
          <div className="space-y-2">
            <Label htmlFor="eligibility_details">Additional Details</Label>
            <Textarea
              id="eligibility_details"
              placeholder="Provide additional details about your eligibility for this deal registration..."
              value={eligibilityData.eligibility_details}
              onChange={(e) => setEligibilityData(prev => ({ ...prev, eligibility_details: e.target.value }))}
              rows={4}
            />
            <p className="text-xs text-slate-500">
              Include any relevant information that supports your eligibility claim
            </p>
          </div>

          {/* Supporting Documents */}
          <div className="space-y-4">
            <Label className="text-base font-medium">Supporting Evidence</Label>

            {/* File Upload */}
            <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:border-slate-400 transition-colors">
              <input
                type="file"
                id="supporting_documents"
                multiple
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt,.xlsx,.xls"
                onChange={handleFileUpload}
                className="hidden"
              />
              <Label htmlFor="supporting_documents" className="cursor-pointer">
                <div className="flex flex-col items-center gap-2">
                  <Upload className="h-8 w-8 text-slate-400" />
                  <span className="text-sm font-medium text-slate-700">
                    Click to upload supporting documents
                  </span>
                  <span className="text-xs text-slate-500">
                    PDF, DOC, DOCX, JPG, PNG, TXT, XLS, XLSX (Max 10MB each)
                  </span>
                </div>
              </Label>
            </div>

            {/* Uploaded Files */}
            {eligibilityData.supporting_documents.length > 0 && (
              <div className="space-y-2">
                <Label className="text-sm font-medium">Uploaded Files</Label>
                <div className="space-y-2">
                  {eligibilityData.supporting_documents.map((file, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border">
                      <div className="flex items-center gap-2">
                        <FileCheck className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-slate-900">{file.name}</span>
                        <span className="text-xs text-slate-500">
                          ({(file.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFile(index)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Recommended Supporting Evidence:</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Email correspondence with end customer</li>
                <li>• Meeting notes or demonstration confirmations</li>
                <li>• Tender documents or RFP responses</li>
                <li>• Preferred vendor letters or certifications</li>
                <li>• Project timelines or implementation plans</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Submit Button */}
      <div className="flex items-center gap-4 pt-6">
        <Button
          type="submit"
          disabled={isLoading || selectedProducts.length === 0 || eligibilityData.eligibility_criteria.length === 0}
          className="flex items-center gap-2"
          size="lg"
        >
          <FileText className="h-5 w-5" />
          {isLoading ? 'Submitting Deal...' : 'Submit Deal Registration'}
        </Button>

        <div className="text-sm text-slate-600">
          {selectedProducts.length === 0 ? (
            'Add at least one product to submit'
          ) : eligibilityData.eligibility_criteria.length === 0 ? (
            'Select eligibility criteria to submit'
          ) : (
            `Ready to submit deal with ${selectedProducts.length} product${selectedProducts.length !== 1 ? 's' : ''} and ${eligibilityData.eligibility_criteria.length} eligibility criteria`
          )}
        </div>
      </div>
    </form>
  );
}
