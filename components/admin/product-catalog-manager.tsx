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
  Plus, 
  Package,
  Edit,
  Trash2,
  Eye,
  Filter,
  PoundSterling
} from "lucide-react";
// import { ProductForm } from "./product-form";

interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category?: string;
  manufacturer?: string;
  specifications?: Record<string, unknown>;
  status: string;
  created_at: string;
  updated_at: string;
  pricing: {
    id: string;
    standard_price: number;
    volume_price?: number;
    deal_reg_price?: number;
    currency: string;
    effective_date: string;
    end_date?: string;
  }[];
}

interface ProductCatalogManagerProps {
  products: Product[];
  categories: string[];
}

export function ProductCatalogManager({ products, categories }: ProductCatalogManagerProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Filter products based on search and filters
  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.manufacturer?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === "all" || product.category === categoryFilter;
    const matchesStatus = statusFilter === "all" || product.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-100 text-green-800">Active</Badge>;
      case 'inactive':
        return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
      case 'discontinued':
        return <Badge className="bg-red-100 text-red-800">Discontinued</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const formatPrice = (price: number, currency: string = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  const getCurrentPricing = (product: Product) => {
    if (!product.pricing || product.pricing.length === 0) return null;
    
    // Get the most recent pricing (assuming sorted by effective_date)
    const currentPricing = product.pricing.find(p => 
      new Date(p.effective_date) <= new Date() && 
      (!p.end_date || new Date(p.end_date) >= new Date())
    ) || product.pricing[0];
    
    return currentPricing;
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setShowProductForm(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setShowProductForm(true);
  };

  const handleCloseForm = () => {
    setShowProductForm(false);
    setEditingProduct(null);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Product Catalog ({filteredProducts.length})
            </CardTitle>
            
            <Button onClick={handleAddProduct} className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Add Product
            </Button>
          </div>
          
          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row gap-2 w-full">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input
                placeholder="Search products, SKUs, descriptions..."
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
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="discontinued">Discontinued</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        
        <CardContent>
          <div className="space-y-4">
            {filteredProducts.map((product) => {
              const pricing = getCurrentPricing(product);
              
              return (
                <div key={product.id} className="border rounded-lg p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      {/* Product Header */}
                      <div className="flex items-center gap-3 mb-2">
                        <div className="h-12 w-12 rounded-lg bg-blue-100 flex items-center justify-center">
                          <Package className="h-6 w-6 text-blue-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-slate-900">{product.name}</h3>
                            {getStatusBadge(product.status)}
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

                      {/* Product Details */}
                      <div className="ml-15 grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        {product.description && (
                          <div>
                            <span className="text-slate-500">Description:</span>
                            <p className="text-slate-700 mt-1">{product.description}</p>
                          </div>
                        )}
                        
                        {pricing && (
                          <div>
                            <span className="text-slate-500">Pricing:</span>
                            <div className="mt-1 space-y-1">
                              <div className="flex items-center gap-2">
                                <PoundSterling className="h-4 w-4 text-green-600" />
                                <span className="font-medium">
                                  Standard: {formatPrice(pricing.standard_price, pricing.currency)}
                                </span>
                              </div>
                              {pricing.volume_price && (
                                <div className="text-slate-600">
                                  Volume: {formatPrice(pricing.volume_price, pricing.currency)}
                                </div>
                              )}
                              {pricing.deal_reg_price && (
                                <div className="text-slate-600">
                                  Deal Reg: {formatPrice(pricing.deal_reg_price, pricing.currency)}
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleEditProduct(product)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {filteredProducts.length === 0 && (
              <div className="text-center py-12">
                <Filter className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                <h3 className="text-lg font-medium text-slate-900 mb-2">No products found</h3>
                <p className="text-slate-600 mb-4">
                  {products.length === 0 
                    ? "No products have been added to the catalog yet."
                    : "Try adjusting your search or filter criteria."
                  }
                </p>
                {products.length === 0 && (
                  <Button onClick={handleAddProduct}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Product
                  </Button>
                )}
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Product Form Modal - TODO: Implement */}
      {showProductForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-slate-600 mb-4">
              Product form will be implemented next. For now, you can add products manually in the database.
            </p>
            <Button onClick={handleCloseForm}>Close</Button>
          </div>
        </div>
      )}
    </>
  );
}
