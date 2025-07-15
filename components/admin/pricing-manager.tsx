"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Search,
  PoundSterling,
  Edit,
  TrendingDown,
  TrendingUp,
  AlertCircle,
  Package,
  Calendar,
  Percent
} from "lucide-react";
import { PricingEditModal } from "./pricing-edit-modal";
import { BulkPricingModal } from "./bulk-pricing-modal";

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

interface PricingManagerProps {
  products: Product[];
}

export function PricingManager({ products }: PricingManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [pricingFilter, setPricingFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showPricingModal, setShowPricingModal] = useState(false);
  const [showBulkPricingModal, setShowBulkPricingModal] = useState(false);

  // Get unique categories
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];

  // Filter products based on search and filters
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
    
    let matchesPricing = true;
    if (pricingFilter === "with-pricing") {
      matchesPricing = product.pricing && product.pricing.length > 0;
    } else if (pricingFilter === "without-pricing") {
      matchesPricing = !product.pricing || product.pricing.length === 0;
    } else if (pricingFilter === "needs-update") {
      // Products with pricing older than 6 months
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      matchesPricing = product.pricing && product.pricing.some(p => 
        new Date(p.updated_at) < sixMonthsAgo
      );
    }
    
    return matchesSearch && matchesCategory && matchesPricing;
  });

  const getCurrentPricing = (product: Product): ProductPricing | null => {
    if (!product.pricing || product.pricing.length === 0) return null;
    
    // Get the most recent pricing
    return product.pricing.find(p => 
      new Date(p.effective_date) <= new Date() && 
      (!p.end_date || new Date(p.end_date) >= new Date())
    ) || product.pricing[0];
  };

  const formatPrice = (price: number, currency: string = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const calculateDiscount = (standardPrice: number, discountPrice: number) => {
    return ((standardPrice - discountPrice) / standardPrice * 100).toFixed(1);
  };

  const getPricingStatus = (product: Product) => {
    const pricing = getCurrentPricing(product);
    if (!pricing) {
      return { status: 'missing', label: 'No Pricing', color: 'bg-red-100 text-red-800' };
    }

    const lastUpdated = new Date(pricing.updated_at);
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    if (lastUpdated < sixMonthsAgo) {
      return { status: 'outdated', label: 'Needs Update', color: 'bg-amber-100 text-amber-800' };
    }

    return { status: 'current', label: 'Current', color: 'bg-green-100 text-green-800' };
  };

  const handleEditPricing = (product: Product) => {
    setEditingProduct(product);
    setShowPricingModal(true);
  };

  const handleClosePricingModal = () => {
    setShowPricingModal(false);
    setEditingProduct(null);
  };

  const handlePricingSuccess = () => {
    // Refresh the page to show updated pricing
    window.location.reload();
  };

  const handleBulkPricingSuccess = () => {
    // Refresh the page to show updated pricing
    window.location.reload();
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <PoundSterling className="h-5 w-5" />
              Product Pricing ({filteredProducts.length})
            </CardTitle>
            
            <Button
              className="flex items-center gap-2"
              onClick={() => setShowBulkPricingModal(true)}
            >
              <TrendingUp className="h-4 w-4" />
              Bulk Price Update
            </Button>
          </div>
          
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-2 w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search products, SKUs, manufacturers..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="All Categories" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category!}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={pricingFilter} onValueChange={setPricingFilter}>
              <SelectTrigger className="w-full sm:w-48">
                <SelectValue placeholder="Pricing Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="with-pricing">With Pricing</SelectItem>
                <SelectItem value="without-pricing">Missing Pricing</SelectItem>
                <SelectItem value="needs-update">Needs Update</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {filteredProducts.map((product) => {
              const pricing = getCurrentPricing(product);
              const pricingStatus = getPricingStatus(product);
              
              return (
                <div key={product.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Product Header */}
                      <div className="flex items-center gap-3 mb-3">
                        <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Package className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-slate-900">{product.name}</h3>
                            <Badge className={pricingStatus.color}>
                              {pricingStatus.label}
                            </Badge>
                            {product.category && (
                              <Badge variant="outline">{product.category}</Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-4 text-sm text-slate-600">
                            <span className="font-mono">SKU: {product.sku}</span>
                            {product.manufacturer && (
                              <span>{product.manufacturer}</span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Pricing Details */}
                      {pricing ? (
                        <div className="ml-15 grid grid-cols-1 md:grid-cols-3 gap-4">
                          {/* Standard Price */}
                          <div className="bg-white p-3 rounded border">
                            <div className="flex items-center gap-2 mb-1">
                              <PoundSterling className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium text-slate-700">Standard Price</span>
                            </div>
                            <div className="text-lg font-bold text-slate-900">
                              {formatPrice(pricing.standard_price, pricing.currency)}
                            </div>
                          </div>

                          {/* Volume Price */}
                          <div className="bg-white p-3 rounded border">
                            <div className="flex items-center gap-2 mb-1">
                              <TrendingDown className="h-4 w-4 text-purple-600" />
                              <span className="text-sm font-medium text-slate-700">Volume Price</span>
                            </div>
                            {pricing.volume_price ? (
                              <div>
                                <div className="text-lg font-bold text-slate-900">
                                  {formatPrice(pricing.volume_price, pricing.currency)}
                                </div>
                                <div className="flex items-center gap-1 text-sm text-purple-600">
                                  <Percent className="h-3 w-3" />
                                  {calculateDiscount(pricing.standard_price, pricing.volume_price)}% off
                                </div>
                              </div>
                            ) : (
                              <div className="text-sm text-slate-500">Not set</div>
                            )}
                          </div>

                          {/* Deal Reg Price */}
                          <div className="bg-white p-3 rounded border">
                            <div className="flex items-center gap-2 mb-1">
                              <TrendingDown className="h-4 w-4 text-emerald-600" />
                              <span className="text-sm font-medium text-slate-700">Deal Reg Price</span>
                            </div>
                            {pricing.deal_reg_price ? (
                              <div>
                                <div className="text-lg font-bold text-slate-900">
                                  {formatPrice(pricing.deal_reg_price, pricing.currency)}
                                </div>
                                <div className="flex items-center gap-1 text-sm text-emerald-600">
                                  <Percent className="h-3 w-3" />
                                  {calculateDiscount(pricing.standard_price, pricing.deal_reg_price)}% off
                                </div>
                              </div>
                            ) : (
                              <div className="text-sm text-slate-500">Not set</div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="ml-15 flex items-center gap-2 p-4 bg-red-50 rounded-lg border border-red-200">
                          <AlertCircle className="h-5 w-5 text-red-600" />
                          <span className="text-red-800 font-medium">No pricing configured for this product</span>
                        </div>
                      )}

                      {/* Last Updated */}
                      {pricing && (
                        <div className="ml-15 mt-3 flex items-center gap-2 text-sm text-slate-500">
                          <Calendar className="h-4 w-4" />
                          Last updated: {new Date(pricing.updated_at).toLocaleDateString('en-GB')}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEditPricing(product)}
                        className="flex items-center gap-2"
                      >
                        <Edit className="h-4 w-4" />
                        Edit Pricing
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <PoundSterling className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No products found</h3>
                <p className="text-slate-600">
                  Try adjusting your search or filter criteria.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pricing Edit Modal */}
      {showPricingModal && editingProduct && (
        <PricingEditModal
          product={editingProduct}
          onClose={handleClosePricingModal}
          onSuccess={handlePricingSuccess}
        />
      )}

      {/* Bulk Pricing Modal */}
      {showBulkPricingModal && (
        <BulkPricingModal
          products={filteredProducts}
          onClose={() => setShowBulkPricingModal(false)}
          onSuccess={handleBulkPricingSuccess}
        />
      )}
    </>
  );
}
