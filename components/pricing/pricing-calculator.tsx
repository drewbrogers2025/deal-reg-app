"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Calculator,
  Plus,
  Trash2,
  Download,
  Mail,
  PoundSterling,
  Package,
  FileText
} from "lucide-react";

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

interface QuoteItem {
  id: string;
  product: Product;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  pricingTier: 'standard' | 'volume' | 'deal_reg';
}

interface PricingCalculatorProps {
  products: Product[];
  userRole: string;
  userEmail: string;
}

export function PricingCalculator({ products, userRole }: PricingCalculatorProps) {
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [quantity, setQuantity] = useState<number>(1);
  const [quoteItems, setQuoteItems] = useState<QuoteItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerCompany, setCustomerCompany] = useState("");
  const [quoteNotes, setQuoteNotes] = useState("");
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  // Get current pricing for a product
  const getCurrentPricing = (product: Product): ProductPricing | null => {
    if (!product.pricing || product.pricing.length === 0) return null;

    const now = new Date();
    return product.pricing.find(p =>
      new Date(p.effective_date) <= now &&
      (!p.end_date || new Date(p.end_date) >= now)
    ) || product.pricing[0];
  };

  // Determine pricing tier based on quantity and user role
  const getPricingTier = (quantity: number, userRole: string): 'standard' | 'volume' | 'deal_reg' => {
    if (userRole === 'staff' || userRole === 'site_admin') {
      return quantity >= 50 ? 'deal_reg' : quantity >= 10 ? 'volume' : 'standard';
    } else {
      return quantity >= 10 ? 'volume' : 'standard';
    }
  };

  // Get unit price based on tier
  const getUnitPrice = (product: Product, tier: 'standard' | 'volume' | 'deal_reg'): number => {
    const pricing = getCurrentPricing(product);
    if (!pricing) return 0;

    switch (tier) {
      case 'volume':
        return pricing.volume_price || pricing.standard_price;
      case 'deal_reg':
        return pricing.deal_reg_price || pricing.volume_price || pricing.standard_price;
      default:
        return pricing.standard_price;
    }
  };

  // Add product to quote
  const addToQuote = () => {
    const product = products.find(p => p.id === selectedProductId);
    if (!product || quantity <= 0) return;

    const tier = getPricingTier(quantity, userRole);
    const unitPrice = getUnitPrice(product, tier);
    const totalPrice = unitPrice * quantity;

    const newItem: QuoteItem = {
      id: `${product.id}-${Date.now()}`,
      product,
      quantity,
      unitPrice,
      totalPrice,
      pricingTier: tier
    };

    setQuoteItems([...quoteItems, newItem]);
    setSelectedProductId("");
    setQuantity(1);
  };

  // Remove item from quote
  const removeFromQuote = (itemId: string) => {
    setQuoteItems(quoteItems.filter(item => item.id !== itemId));
  };

  // Calculate totals
  const totals = useMemo(() => {
    const subtotal = quoteItems.reduce((sum, item) => sum + item.totalPrice, 0);
    const tax = subtotal * 0.2; // 20% VAT
    const total = subtotal + tax;

    return { subtotal, tax, total };
  }, [quoteItems]);

  // Format price
  const formatPrice = (price: number, currency: string = 'GBP') => {
    return new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: currency,
    }).format(price);
  };

  // Generate PDF quote (placeholder)
  const generatePDF = async () => {
    if (quoteItems.length === 0) {
      alert('Please add items to the quote before generating PDF.');
      return;
    }

    setIsGeneratingPDF(true);
    try {
      // TODO: Implement PDF generation
      await new Promise(resolve => setTimeout(resolve, 1000));
      alert('PDF generation will be implemented in the next phase.');
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Error generating PDF. Please try again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5" />
            Pricing Calculator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-gray-600">
            Calculate pricing for products and generate professional quotations.
            {userRole === 'reseller'
              ? ' Volume pricing available for orders of 10+ units.'
              : ' Access to all pricing tiers including deal registration pricing.'
            }
          </p>
        </CardContent>
      </Card>

      {/* Product Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Add Products
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="product">Product</Label>
              <Select value={selectedProductId} onValueChange={setSelectedProductId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a product..." />
                </SelectTrigger>
                <SelectContent>
                  {products.map((product) => (
                    <SelectItem key={product.id} value={product.id}>
                      <div className="flex flex-col">
                        <span className="font-medium">{product.name}</span>
                        <span className="text-sm text-gray-500">{product.sku}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
              />
            </div>

            <div className="flex items-end">
              <Button
                onClick={addToQuote}
                disabled={!selectedProductId || quantity <= 0}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add to Quote
              </Button>
            </div>
          </div>

          {/* Pricing Preview */}
          {selectedProductId && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              {(() => {
                const product = products.find(p => p.id === selectedProductId);
                if (!product) return null;

                const tier = getPricingTier(quantity, userRole);
                const unitPrice = getUnitPrice(product, tier);
                const totalPrice = unitPrice * quantity;

                return (
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-medium">{product.name}</span>
                      <Badge variant="outline">
                        {tier === 'deal_reg' ? 'Deal Registration' :
                         tier === 'volume' ? 'Volume Pricing' : 'Standard Pricing'}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Unit Price:</span>
                      <span>{formatPrice(unitPrice)}</span>
                    </div>
                    <div className="flex justify-between font-medium">
                      <span>Total:</span>
                      <span>{formatPrice(totalPrice)}</span>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quote Items */}
      {quoteItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Quote Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Pricing Tier</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead className="w-[50px]">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {quoteItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.product.name}</TableCell>
                    <TableCell className="font-mono text-sm">{item.product.sku}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{formatPrice(item.unitPrice)}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {item.pricingTier === 'deal_reg' ? 'Deal Reg' :
                         item.pricingTier === 'volume' ? 'Volume' : 'Standard'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{formatPrice(item.totalPrice)}</TableCell>
                    <TableCell>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeFromQuote(item.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {/* Totals */}
            <div className="mt-6 space-y-2 border-t pt-4">
              <div className="flex justify-between text-sm">
                <span>Subtotal:</span>
                <span>{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>VAT (20%):</span>
                <span>{formatPrice(totals.tax)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold border-t pt-2">
                <span>Total:</span>
                <span>{formatPrice(totals.total)}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Customer Information & Quote Generation */}
      {quoteItems.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Generate Quotation</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="customerName">Customer Name</Label>
                <Input
                  id="customerName"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter customer name"
                />
              </div>
              <div>
                <Label htmlFor="customerEmail">Customer Email</Label>
                <Input
                  id="customerEmail"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Enter customer email"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="customerCompany">Company Name</Label>
              <Input
                id="customerCompany"
                value={customerCompany}
                onChange={(e) => setCustomerCompany(e.target.value)}
                placeholder="Enter company name"
              />
            </div>

            <div>
              <Label htmlFor="quoteNotes">Notes (Optional)</Label>
              <Textarea
                id="quoteNotes"
                value={quoteNotes}
                onChange={(e) => setQuoteNotes(e.target.value)}
                placeholder="Add any additional notes or terms..."
                rows={3}
              />
            </div>

            <div className="flex gap-4">
              <Button
                onClick={generatePDF}
                disabled={isGeneratingPDF || !customerName}
                className="flex items-center gap-2"
              >
                <Download className="h-4 w-4" />
                {isGeneratingPDF ? 'Generating...' : 'Download PDF Quote'}
              </Button>

              <Button
                variant="outline"
                onClick={() => alert('Email functionality will be implemented in the next phase.')}
                disabled={isGeneratingPDF || !customerName || !customerEmail}
                className="flex items-center gap-2"
              >
                <Mail className="h-4 w-4" />
                Email Quote
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty State */}
      {quoteItems.length === 0 && (
        <Card>
          <CardContent className="text-center py-12">
            <PoundSterling className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No Items Added
            </h3>
            <p className="text-gray-600">
              Select products above to start building your quote.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}