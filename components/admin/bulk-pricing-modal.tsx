"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  X, 
  TrendingUp, 
  Save, 
  AlertCircle,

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

interface BulkPricingModalProps {
  products: Product[];
  onClose: () => void;
  onSuccess?: () => void;
}

export function BulkPricingModal({ products, onClose, onSuccess }: BulkPricingModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());

  const [updateType, setUpdateType] = useState<'percentage' | 'fixed'>('percentage');
  const [priceType, setPriceType] = useState<'standard' | 'volume' | 'deal_reg' | 'all'>('standard');
  const [adjustmentValue, setAdjustmentValue] = useState('');
  const [effectiveDate, setEffectiveDate] = useState(new Date().toISOString().split('T')[0]);

  // Filter products that have pricing
  const productsWithPricing = products.filter(p => p.pricing && p.pricing.length > 0);

  const formatPrice = (price: number, currency: string = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const getCurrentPricing = (product: Product): ProductPricing | null => {
    if (!product.pricing || product.pricing.length === 0) return null;
    return product.pricing[0];
  };

  const calculateNewPrice = (currentPrice: number, adjustment: number, type: 'percentage' | 'fixed') => {
    if (type === 'percentage') {
      return currentPrice * (1 + adjustment / 100);
    } else {
      return currentPrice + adjustment;
    }
  };

  const handleProductToggle = (productId: string) => {
    const newSelected = new Set(selectedProducts);
    if (newSelected.has(productId)) {
      newSelected.delete(productId);
    } else {
      newSelected.add(productId);
    }
    setSelectedProducts(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedProducts.size === productsWithPricing.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(productsWithPricing.map(p => p.id)));
    }
  };

  const validateForm = () => {
    if (selectedProducts.size === 0) {
      return "Please select at least one product";
    }
    if (!adjustmentValue || isNaN(parseFloat(adjustmentValue))) {
      return "Please enter a valid adjustment value";
    }
    const adjustment = parseFloat(adjustmentValue);
    if (updateType === 'percentage' && adjustment < -100) {
      return "Percentage decrease cannot be more than 100%";
    }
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
      const adjustment = parseFloat(adjustmentValue);
      const updates = [];

      for (const productId of selectedProducts) {
        const product = productsWithPricing.find(p => p.id === productId);
        if (!product) continue;

        const currentPricing = getCurrentPricing(product);
        if (!currentPricing) continue;

        const newPricing = { ...currentPricing };

        // Apply adjustments based on price type
        if (priceType === 'standard' || priceType === 'all') {
          newPricing.standard_price = calculateNewPrice(currentPricing.standard_price, adjustment, updateType);
        }
        if ((priceType === 'volume' || priceType === 'all') && currentPricing.volume_price) {
          newPricing.volume_price = calculateNewPrice(currentPricing.volume_price, adjustment, updateType);
        }
        if ((priceType === 'deal_reg' || priceType === 'all') && currentPricing.deal_reg_price) {
          newPricing.deal_reg_price = calculateNewPrice(currentPricing.deal_reg_price, adjustment, updateType);
        }

        // Ensure pricing hierarchy is maintained
        if (newPricing.volume_price && newPricing.volume_price >= newPricing.standard_price) {
          newPricing.volume_price = newPricing.standard_price * 0.9; // 10% discount minimum
        }
        if (newPricing.deal_reg_price && newPricing.deal_reg_price >= newPricing.standard_price) {
          newPricing.deal_reg_price = newPricing.standard_price * 0.8; // 20% discount minimum
        }
        if (newPricing.deal_reg_price && newPricing.volume_price && newPricing.deal_reg_price >= newPricing.volume_price) {
          newPricing.deal_reg_price = newPricing.volume_price * 0.9; // Additional discount
        }

        updates.push({
          id: currentPricing.id,
          standard_price: Math.round(newPricing.standard_price * 100) / 100,
          volume_price: newPricing.volume_price ? Math.round(newPricing.volume_price * 100) / 100 : null,
          deal_reg_price: newPricing.deal_reg_price ? Math.round(newPricing.deal_reg_price * 100) / 100 : null,
          effective_date: effectiveDate,
          updated_at: new Date().toISOString(),
        });
      }

      // Perform bulk update
      for (const update of updates) {
        const { error: updateError } = await supabase
          .from('product_pricing')
          .update(update)
          .eq('id', update.id);

        if (updateError) {
          throw updateError;
        }
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 2000);

    } catch (err) {
      console.error('Error updating pricing:', err);
      setError(err instanceof Error ? err.message : 'Failed to update pricing');
    } finally {
      setIsLoading(false);
    }
  };

  const previewAdjustment = () => {
    if (!adjustmentValue || selectedProducts.size === 0) return null;
    
    const adjustment = parseFloat(adjustmentValue);
    const sampleProduct = productsWithPricing.find(p => selectedProducts.has(p.id));
    if (!sampleProduct) return null;

    const currentPricing = getCurrentPricing(sampleProduct);
    if (!currentPricing) return null;

    const newStandardPrice = calculateNewPrice(currentPricing.standard_price, adjustment, updateType);
    
    return {
      product: sampleProduct,
      oldPrice: currentPricing.standard_price,
      newPrice: newStandardPrice,
    };
  };

  const preview = previewAdjustment();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <Card className="border-0 shadow-none">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Bulk Price Update</CardTitle>
                  <p className="text-sm text-slate-600">Update pricing for multiple products</p>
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
                <p className="text-slate-600">
                  Updated pricing for {selectedProducts.size} product{selectedProducts.size !== 1 ? 's' : ''}.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Error Display */}
                {error && (
                  <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <span className="text-sm text-red-800">{error}</span>
                  </div>
                )}

                {/* Update Configuration */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label>Update Type</Label>
                    <Select value={updateType} onValueChange={(value: 'percentage' | 'fixed') => setUpdateType(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="percentage">Percentage Change</SelectItem>
                        <SelectItem value="fixed">Fixed Amount</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Price Type</Label>
                    <Select value={priceType} onValueChange={(value: 'standard' | 'volume' | 'deal_reg' | 'all') => setPriceType(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard Price Only</SelectItem>
                        <SelectItem value="volume">Volume Price Only</SelectItem>
                        <SelectItem value="deal_reg">Deal Reg Price Only</SelectItem>
                        <SelectItem value="all">All Price Tiers</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="adjustment">
                      {updateType === 'percentage' ? 'Percentage (%)' : 'Amount (£)'}
                    </Label>
                    <Input
                      id="adjustment"
                      type="number"
                      step="0.01"
                      placeholder={updateType === 'percentage' ? '10' : '5.00'}
                      value={adjustmentValue}
                      onChange={(e) => setAdjustmentValue(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="effective_date">Effective Date</Label>
                  <Input
                    id="effective_date"
                    type="date"
                    value={effectiveDate}
                    onChange={(e) => setEffectiveDate(e.target.value)}
                  />
                </div>

                {/* Preview */}
                {preview && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <h4 className="font-medium text-blue-900 mb-2">Preview (Example: {preview.product.name})</h4>
                    <div className="flex items-center gap-4 text-sm">
                      <span className="text-blue-700">
                        Current: {formatPrice(preview.oldPrice)}
                      </span>
                      <span className="text-blue-700">→</span>
                      <span className="font-medium text-blue-900">
                        New: {formatPrice(preview.newPrice)}
                      </span>
                      <Badge variant="outline" className="text-blue-700">
                        {updateType === 'percentage' 
                          ? `${adjustmentValue}%` 
                          : `${parseFloat(adjustmentValue) >= 0 ? '+' : ''}£${adjustmentValue}`
                        }
                      </Badge>
                    </div>
                  </div>
                )}

                {/* Product Selection */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Select Products ({selectedProducts.size} of {productsWithPricing.length} selected)</Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleSelectAll}
                    >
                      {selectedProducts.size === productsWithPricing.length ? 'Deselect All' : 'Select All'}
                    </Button>
                  </div>

                  <div className="max-h-64 overflow-y-auto border rounded-lg">
                    {productsWithPricing.map((product) => {
                      const pricing = getCurrentPricing(product);
                      return (
                        <div key={product.id} className="flex items-center gap-3 p-3 border-b last:border-b-0 hover:bg-slate-50">
                          <Checkbox
                            checked={selectedProducts.has(product.id)}
                            onCheckedChange={() => handleProductToggle(product.id)}
                          />
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium text-slate-900">{product.name}</span>
                              <Badge variant="outline">{product.sku}</Badge>
                            </div>
                            {pricing && (
                              <div className="text-sm text-slate-600">
                                Standard: {formatPrice(pricing.standard_price, pricing.currency)}
                                {pricing.volume_price && ` • Volume: ${formatPrice(pricing.volume_price, pricing.currency)}`}
                                {pricing.deal_reg_price && ` • Deal Reg: ${formatPrice(pricing.deal_reg_price, pricing.currency)}`}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 pt-4 border-t">
                  <Button
                    type="submit"
                    disabled={isLoading || selectedProducts.size === 0}
                    className="flex items-center gap-2"
                  >
                    <Save className="h-4 w-4" />
                    {isLoading ? 'Updating...' : `Update ${selectedProducts.size} Product${selectedProducts.size !== 1 ? 's' : ''}`}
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
