"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  PoundSterling, 
  Save, 
  AlertCircle, 
  TrendingDown,
  Package,
  Calendar,
  Percent
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ProductPricing {
  id: string;
  standard_price: number;
  volume_price?: number;
  deal_reg_price?: number;
  currency: string;
  effective_date: string;
  end_date?: string;
  created_at: string;
  updated_at: string;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  manufacturer?: string;
  status: string;
  created_at: string;
  pricing: ProductPricing[];
}

interface PricingEditModalProps {
  product: Product;
  onClose: () => void;
  onSuccess?: () => void;
}

export function PricingEditModal({ product, onClose, onSuccess }: PricingEditModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  // Get current pricing or set defaults
  const currentPricing = product.pricing && product.pricing.length > 0 
    ? product.pricing[0] 
    : null;

  const [formData, setFormData] = useState({
    standard_price: currentPricing?.standard_price?.toString() || '',
    volume_price: currentPricing?.volume_price?.toString() || '',
    deal_reg_price: currentPricing?.deal_reg_price?.toString() || '',
    currency: currentPricing?.currency || 'GBP',
    effective_date: currentPricing?.effective_date || new Date().toISOString().split('T')[0],
  });

  const formatPrice = (price: number, currency: string = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const calculateDiscount = (standardPrice: number, discountPrice: number) => {
    if (!standardPrice || !discountPrice) return 0;
    return ((standardPrice - discountPrice) / standardPrice * 100);
  };

  const validatePricing = () => {
    const standard = parseFloat(formData.standard_price);
    const volume = parseFloat(formData.volume_price);
    const dealReg = parseFloat(formData.deal_reg_price);

    if (!standard || standard <= 0) {
      return "Standard price is required and must be greater than 0";
    }

    if (volume && volume >= standard) {
      return "Volume price must be less than standard price";
    }

    if (dealReg && dealReg >= standard) {
      return "Deal registration price must be less than standard price";
    }

    if (volume && dealReg && dealReg >= volume) {
      return "Deal registration price should be less than volume price";
    }

    return null;
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationError = validatePricing();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      
      const pricingData = {
        product_id: product.id,
        standard_price: parseFloat(formData.standard_price),
        volume_price: formData.volume_price ? parseFloat(formData.volume_price) : null,
        deal_reg_price: formData.deal_reg_price ? parseFloat(formData.deal_reg_price) : null,
        currency: formData.currency,
        effective_date: formData.effective_date,
        updated_at: new Date().toISOString(),
      };

      let result;

      if (currentPricing) {
        // Update existing pricing
        result = await supabase
          .from('product_pricing')
          .update(pricingData)
          .eq('id', currentPricing.id)
          .select();
      } else {
        // Create new pricing
        result = await supabase
          .from('product_pricing')
          .insert({
            ...pricingData,
            created_at: new Date().toISOString(),
          })
          .select();
      }

      if (result.error) {
        throw result.error;
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);

    } catch (err) {
      console.error('Error updating pricing:', err);
      setError(err instanceof Error ? err.message : 'Failed to update pricing');
    } finally {
      setIsLoading(false);
    }
  };

  const standardPrice = parseFloat(formData.standard_price) || 0;
  const volumePrice = parseFloat(formData.volume_price) || 0;
  const dealRegPrice = parseFloat(formData.deal_reg_price) || 0;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <Card className="border-0 shadow-none">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-blue-100 flex items-center justify-center">
                  <Package className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Edit Pricing</CardTitle>
                  <p className="text-sm text-slate-600">{product.name}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>

          <CardContent className="p-6">
            {success ? (
              <div className="text-center py-8">
                <div className="h-12 w-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                  <Save className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">Pricing Updated Successfully</h3>
                <p className="text-slate-600">The pricing for {product.name} has been updated.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Product Info */}
                <div className="bg-slate-50 p-4 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">{product.sku}</Badge>
                    {product.category && <Badge variant="outline">{product.category}</Badge>}
                  </div>
                  <h3 className="font-medium text-slate-900">{product.name}</h3>
                  {product.manufacturer && (
                    <p className="text-sm text-slate-600">{product.manufacturer}</p>
                  )}
                </div>

                {/* Error Display */}
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <span className="text-sm text-red-800">{error}</span>
                  </div>
                )}

                {/* Pricing Form */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Standard Price */}
                  <div className="space-y-2">
                    <Label htmlFor="standard_price" className="flex items-center gap-2">
                      <PoundSterling className="h-4 w-4 text-blue-600" />
                      Standard Price *
                    </Label>
                    <Input
                      id="standard_price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={formData.standard_price}
                      onChange={(e) => handleInputChange('standard_price', e.target.value)}
                      required
                    />
                    {standardPrice > 0 && (
                      <p className="text-sm text-slate-600">
                        {formatPrice(standardPrice, formData.currency)}
                      </p>
                    )}
                  </div>

                  {/* Effective Date */}
                  <div className="space-y-2">
                    <Label htmlFor="effective_date" className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-slate-600" />
                      Effective Date
                    </Label>
                    <Input
                      id="effective_date"
                      type="date"
                      value={formData.effective_date}
                      onChange={(e) => handleInputChange('effective_date', e.target.value)}
                    />
                  </div>

                  {/* Volume Price */}
                  <div className="space-y-2">
                    <Label htmlFor="volume_price" className="flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-purple-600" />
                      Volume Price
                    </Label>
                    <Input
                      id="volume_price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={formData.volume_price}
                      onChange={(e) => handleInputChange('volume_price', e.target.value)}
                    />
                    {volumePrice > 0 && standardPrice > 0 && (
                      <div className="space-y-1">
                        <p className="text-sm text-slate-600">
                          {formatPrice(volumePrice, formData.currency)}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-purple-600">
                          <Percent className="h-3 w-3" />
                          {calculateDiscount(standardPrice, volumePrice).toFixed(1)}% discount
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Deal Registration Price */}
                  <div className="space-y-2">
                    <Label htmlFor="deal_reg_price" className="flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-emerald-600" />
                      Deal Registration Price
                    </Label>
                    <Input
                      id="deal_reg_price"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      value={formData.deal_reg_price}
                      onChange={(e) => handleInputChange('deal_reg_price', e.target.value)}
                    />
                    {dealRegPrice > 0 && standardPrice > 0 && (
                      <div className="space-y-1">
                        <p className="text-sm text-slate-600">
                          {formatPrice(dealRegPrice, formData.currency)}
                        </p>
                        <div className="flex items-center gap-1 text-sm text-emerald-600">
                          <Percent className="h-3 w-3" />
                          {calculateDiscount(standardPrice, dealRegPrice).toFixed(1)}% discount
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Pricing Summary */}
                {standardPrice > 0 && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-900 mb-3">Pricing Summary</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-blue-700">Standard:</span>
                        <div className="font-medium text-blue-900">
                          {formatPrice(standardPrice, formData.currency)}
                        </div>
                      </div>
                      {volumePrice > 0 && (
                        <div>
                          <span className="text-blue-700">Volume:</span>
                          <div className="font-medium text-blue-900">
                            {formatPrice(volumePrice, formData.currency)}
                            <span className="text-purple-600 ml-1">
                              (-{calculateDiscount(standardPrice, volumePrice).toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      )}
                      {dealRegPrice > 0 && (
                        <div>
                          <span className="text-blue-700">Deal Reg:</span>
                          <div className="font-medium text-blue-900">
                            {formatPrice(dealRegPrice, formData.currency)}
                            <span className="text-emerald-600 ml-1">
                              (-{calculateDiscount(standardPrice, dealRegPrice).toFixed(1)}%)
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-4 border-t">
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {isLoading ? 'Saving...' : currentPricing ? 'Update Pricing' : 'Create Pricing'}
                  </Button>
                  <Button type="button" variant="outline" onClick={onClose}>
                    Cancel
                  </Button>
                </div>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
