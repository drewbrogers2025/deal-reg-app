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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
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
import { ProductFormModal } from "./product-form-modal";
import { createClient } from "@/lib/supabase/client";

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
  const [showAddProductModal, setShowAddProductModal] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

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
    setShowAddProductModal(true);
  };

  const handleAddProductSuccess = () => {
    // Refresh the page to show the new product
    window.location.reload();
  };

  const handleViewProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsViewModalOpen(true);
  };

  const handleEditProduct = (product: Product) => {
    // TODO: Implement edit functionality
    alert(`Edit functionality for "${product.name}" will be implemented in the next phase.`);
  };

  const handleDeleteProduct = (product: Product) => {
    setSelectedProduct(product);
    setIsDeleteDialogOpen(true);
  };

  const confirmDeleteProduct = async () => {
    if (!selectedProduct) return;

    setIsDeleting(true);
    try {
      const supabase = createClient();

      // Delete product pricing first (foreign key constraint)
      await supabase
        .from('product_pricing')
        .delete()
        .eq('product_id', selectedProduct.id);

      // Delete the product
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', selectedProduct.id);

      if (error) {
        console.error('Error deleting product:', error);
        alert('Error deleting product. Please try again.');
      } else {
        // Refresh the page to show updated products
        window.location.reload();
      }
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Error deleting product. Please try again.');
    } finally {
      setIsDeleting(false);
      setIsDeleteDialogOpen(false);
      setSelectedProduct(null);
    }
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
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleViewProduct(product)}
                        title="View Product Details"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEditProduct(product)}
                        title="Edit Product"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteProduct(product)}
                        title="Delete Product"
                      >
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

      {/* Add Product Modal */}
      {showAddProductModal && (
        <ProductFormModal
          onClose={() => setShowAddProductModal(false)}
          onSuccess={handleAddProductSuccess}
        />
      )}

      {/* Edit Product Modal - TODO: Implement edit functionality */}

      {/* View Product Modal */}
      <Dialog open={isViewModalOpen} onOpenChange={setIsViewModalOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Product Details</DialogTitle>
            <DialogDescription>
              Complete information for {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>

          {selectedProduct && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">SKU</label>
                  <p className="text-lg font-mono">{selectedProduct.sku}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Status</label>
                  <div className="mt-1">
                    <Badge variant={selectedProduct.status === 'active' ? 'default' : 'secondary'}>
                      {selectedProduct.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Category</label>
                  <p>{selectedProduct.category || 'Not specified'}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-500">Manufacturer</label>
                  <p>{selectedProduct.manufacturer || 'Not specified'}</p>
                </div>
              </div>

              {/* Description */}
              {selectedProduct.description && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="mt-1 text-gray-700">{selectedProduct.description}</p>
                </div>
              )}

              {/* Pricing Information */}
              {selectedProduct.pricing && selectedProduct.pricing.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Pricing</label>
                  <div className="mt-2 space-y-3">
                    {selectedProduct.pricing.map((pricing) => (
                      <Card key={pricing.id} className="p-4">
                        <div className="grid grid-cols-3 gap-4">
                          <div>
                            <span className="text-sm text-gray-500">Standard Price</span>
                            <p className="font-medium">
                              {formatPrice(pricing.standard_price, pricing.currency)}
                            </p>
                          </div>
                          {pricing.volume_price && (
                            <div>
                              <span className="text-sm text-gray-500">Volume Price</span>
                              <p className="font-medium">
                                {formatPrice(pricing.volume_price, pricing.currency)}
                              </p>
                            </div>
                          )}
                          {pricing.deal_reg_price && (
                            <div>
                              <span className="text-sm text-gray-500">Deal Reg Price</span>
                              <p className="font-medium">
                                {formatPrice(pricing.deal_reg_price, pricing.currency)}
                              </p>
                            </div>
                          )}
                        </div>
                        <div className="mt-2 text-xs text-gray-500">
                          Effective: {new Date(pricing.effective_date).toLocaleDateString()}
                          {pricing.end_date && ` - ${new Date(pricing.end_date).toLocaleDateString()}`}
                        </div>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {/* Specifications */}
              {selectedProduct.specifications && Object.keys(selectedProduct.specifications).length > 0 && (
                <div>
                  <label className="text-sm font-medium text-gray-500">Specifications</label>
                  <div className="mt-2 bg-gray-50 rounded-lg p-4">
                    <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                      {JSON.stringify(selectedProduct.specifications, null, 2)}
                    </pre>
                  </div>
                </div>
              )}

              {/* Timestamps */}
              <div className="grid grid-cols-2 gap-4 text-sm text-gray-500">
                <div>
                  <span className="font-medium">Created:</span> {new Date(selectedProduct.created_at).toLocaleString()}
                </div>
                <div>
                  <span className="font-medium">Updated:</span> {new Date(selectedProduct.updated_at).toLocaleString()}
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsViewModalOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{selectedProduct?.name}&rdquo;? This action cannot be undone.
              All associated pricing information will also be deleted.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDeleteProduct}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? 'Deleting...' : 'Delete Product'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
