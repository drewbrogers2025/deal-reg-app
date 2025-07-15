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
  X, 
  Package, 
  Save, 
  AlertCircle,
  Plus
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

interface ProductFormModalProps {
  onClose: () => void;
  onSuccess?: () => void;
}

export function ProductFormModal({ onClose, onSuccess }: ProductFormModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    sku: '',
    name: '',
    description: '',
    category: '',
    manufacturer: '',
    status: 'active',
    specifications: '',
  });

  const categories = [
    'Software',
    'Hardware', 
    'Cloud Services',
    'Professional Services',
    'Support & Maintenance',
    'Training & Certification'
  ];

  const manufacturers = [
    'Microsoft',
    'Cisco',
    'VMware',
    'Dell',
    'HP',
    'Lenovo',
    'Adobe',
    'Salesforce',
    'Oracle',
    'IBM',
    'Other'
  ];

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  const validateForm = () => {
    if (!formData.sku.trim()) {
      return "SKU is required";
    }
    if (!formData.name.trim()) {
      return "Product name is required";
    }
    if (!formData.category) {
      return "Category is required";
    }
    if (!formData.manufacturer) {
      return "Manufacturer is required";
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
      
      // Parse specifications as JSON if provided
      let specifications = null;
      if (formData.specifications.trim()) {
        try {
          specifications = JSON.parse(formData.specifications);
        } catch {
          // If not valid JSON, store as simple object
          specifications = { notes: formData.specifications };
        }
      }

      const productData = {
        sku: formData.sku.trim().toUpperCase(),
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        category: formData.category,
        manufacturer: formData.manufacturer,
        status: formData.status,
        specifications: specifications,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      const { error: insertError } = await supabase
        .from('products')
        .insert(productData)
        .select();

      if (insertError) {
        if (insertError.code === '23505') {
          throw new Error('A product with this SKU already exists');
        }
        throw insertError;
      }

      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
        onClose();
      }, 1500);

    } catch (err) {
      console.error('Error creating product:', err);
      setError(err instanceof Error ? err.message : 'Failed to create product');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <Card className="border-0 shadow-none">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-green-100 flex items-center justify-center">
                  <Plus className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <CardTitle className="text-lg">Add New Product</CardTitle>
                  <p className="text-sm text-slate-600">Create a new product in the catalog</p>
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
                  <Package className="h-6 w-6 text-green-600" />
                </div>
                <h3 className="text-lg font-medium text-slate-900 mb-2">Product Created Successfully</h3>
                <p className="text-slate-600">The new product has been added to the catalog.</p>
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

                {/* Basic Information */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="sku">SKU *</Label>
                    <Input
                      id="sku"
                      placeholder="e.g., MS-365-E3"
                      value={formData.sku}
                      onChange={(e) => handleInputChange('sku', e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                        <SelectItem value="discontinued">Discontinued</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name">Product Name *</Label>
                  <Input
                    id="name"
                    placeholder="e.g., Microsoft 365 E3"
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Product description..."
                    value={formData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    rows={3}
                  />
                </div>

                {/* Category and Manufacturer */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="category">Category *</Label>
                    <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((category) => (
                          <SelectItem key={category} value={category}>
                            {category}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="manufacturer">Manufacturer *</Label>
                    <Select value={formData.manufacturer} onValueChange={(value) => handleInputChange('manufacturer', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select manufacturer" />
                      </SelectTrigger>
                      <SelectContent>
                        {manufacturers.map((manufacturer) => (
                          <SelectItem key={manufacturer} value={manufacturer}>
                            {manufacturer}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Specifications */}
                <div className="space-y-2">
                  <Label htmlFor="specifications">Specifications (JSON format)</Label>
                  <Textarea
                    id="specifications"
                    placeholder='{"users": "per user", "features": ["Feature 1", "Feature 2"]}'
                    value={formData.specifications}
                    onChange={(e) => handleInputChange('specifications', e.target.value)}
                    rows={4}
                  />
                  <p className="text-xs text-slate-500">
                    Enter specifications in JSON format or plain text. Example: {`{"users": "per user", "storage": "1TB"}`}
                  </p>
                </div>

                {/* Preview */}
                {formData.name && (
                  <div className="bg-slate-50 p-4 rounded-lg border">
                    <h4 className="font-medium text-slate-900 mb-2">Preview</h4>
                    <div className="flex items-center gap-2 mb-2">
                      <Badge variant="outline">{formData.sku || 'SKU'}</Badge>
                      {formData.category && <Badge variant="outline">{formData.category}</Badge>}
                      <Badge className={
                        formData.status === 'active' ? 'bg-green-100 text-green-800' :
                        formData.status === 'inactive' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }>
                        {formData.status}
                      </Badge>
                    </div>
                    <h3 className="font-medium text-slate-900">{formData.name}</h3>
                    {formData.manufacturer && (
                      <p className="text-sm text-slate-600">{formData.manufacturer}</p>
                    )}
                    {formData.description && (
                      <p className="text-sm text-slate-600 mt-1">{formData.description}</p>
                    )}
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
                    {isLoading ? 'Creating...' : 'Create Product'}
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
