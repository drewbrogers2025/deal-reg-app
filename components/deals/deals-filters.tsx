"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Filter, 
  X, 
  Calendar,
  PoundSterling
} from "lucide-react";

interface DealsFiltersProps {
  currentFilters: {
    status?: string[];
    search?: string;
    date_from?: string;
    date_to?: string;
    min_value?: number;
    max_value?: number;
  };
  userRole: 'reseller' | 'staff' | 'site_admin';
}

export function DealsFilters({ currentFilters }: DealsFiltersProps) {
  const router = useRouter();
  
  const [filters, setFilters] = useState({
    status: currentFilters.status?.join(',') || '',
    search: currentFilters.search || '',
    date_from: currentFilters.date_from || '',
    date_to: currentFilters.date_to || '',
    min_value: currentFilters.min_value?.toString() || '',
    max_value: currentFilters.max_value?.toString() || '',
  });

  const statusOptions = [
    { value: 'draft', label: 'Draft', color: 'bg-gray-100 text-gray-800' },
    { value: 'submitted', label: 'Submitted', color: 'bg-blue-100 text-blue-800' },
    { value: 'under_review', label: 'Under Review', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'approved', label: 'Approved', color: 'bg-green-100 text-green-800' },
    { value: 'rejected', label: 'Rejected', color: 'bg-red-100 text-red-800' },
    { value: 'cancelled', label: 'Cancelled', color: 'bg-gray-100 text-gray-800' },
  ];

  const applyFilters = () => {
    const params = new URLSearchParams();
    
    if (filters.status) params.set('status', filters.status);
    if (filters.search) params.set('search', filters.search);
    if (filters.date_from) params.set('date_from', filters.date_from);
    if (filters.date_to) params.set('date_to', filters.date_to);
    if (filters.min_value) params.set('min_value', filters.min_value);
    if (filters.max_value) params.set('max_value', filters.max_value);

    router.push(`?${params.toString()}`);
  };

  const clearFilters = () => {
    setFilters({
      status: '',
      search: '',
      date_from: '',
      date_to: '',
      min_value: '',
      max_value: '',
    });
    router.push(window.location.pathname);
  };

  const removeStatusFilter = (statusToRemove: string) => {
    const currentStatuses = filters.status.split(',').filter(s => s);
    const newStatuses = currentStatuses.filter(s => s !== statusToRemove);
    setFilters(prev => ({ ...prev, status: newStatuses.join(',') }));
  };

  const addStatusFilter = (status: string) => {
    const currentStatuses = filters.status.split(',').filter(s => s);
    if (!currentStatuses.includes(status)) {
      const newStatuses = [...currentStatuses, status];
      setFilters(prev => ({ ...prev, status: newStatuses.join(',') }));
    }
  };

  const hasActiveFilters = Object.values(filters).some(value => value !== '');
  const selectedStatuses = filters.status.split(',').filter(s => s);

  return (
    <div className="space-y-4">
      {/* Search and Status Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Search */}
        <div className="space-y-2">
          <Label htmlFor="search">Search Deals</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="search"
              placeholder="Search by deal name or customer..."
              value={filters.search}
              onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              className="pl-10"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="space-y-2">
          <Label>Status</Label>
          <Select onValueChange={addStatusFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Add status filter..." />
            </SelectTrigger>
            <SelectContent>
              {statusOptions.map((option) => (
                <SelectItem 
                  key={option.value} 
                  value={option.value}
                  disabled={selectedStatuses.includes(option.value)}
                >
                  <div className="flex items-center gap-2">
                    <Badge className={`${option.color} text-xs`}>
                      {option.label}
                    </Badge>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          
          {/* Selected Status Badges */}
          {selectedStatuses.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {selectedStatuses.map((status) => {
                const option = statusOptions.find(opt => opt.value === status);
                return (
                  <Badge 
                    key={status} 
                    className={`${option?.color} cursor-pointer hover:opacity-80`}
                    onClick={() => removeStatusFilter(status)}
                  >
                    {option?.label}
                    <X className="ml-1 h-3 w-3" />
                  </Badge>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Date Range Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date_from">From Date</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="date_from"
              type="date"
              value={filters.date_from}
              onChange={(e) => setFilters(prev => ({ ...prev, date_from: e.target.value }))}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="date_to">To Date</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="date_to"
              type="date"
              value={filters.date_to}
              onChange={(e) => setFilters(prev => ({ ...prev, date_to: e.target.value }))}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Value Range Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="min_value">Minimum Value</Label>
          <div className="relative">
            <PoundSterling className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="min_value"
              type="number"
              placeholder="0"
              value={filters.min_value}
              onChange={(e) => setFilters(prev => ({ ...prev, min_value: e.target.value }))}
              className="pl-10"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_value">Maximum Value</Label>
          <div className="relative">
            <PoundSterling className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              id="max_value"
              type="number"
              placeholder="1000000"
              value={filters.max_value}
              onChange={(e) => setFilters(prev => ({ ...prev, max_value: e.target.value }))}
              className="pl-10"
            />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        <Button onClick={applyFilters} className="flex items-center gap-2">
          <Filter className="h-4 w-4" />
          Apply Filters
        </Button>
        
        {hasActiveFilters && (
          <Button variant="outline" onClick={clearFilters} className="flex items-center gap-2">
            <X className="h-4 w-4" />
            Clear All
          </Button>
        )}
        
        {hasActiveFilters && (
          <span className="text-sm text-gray-600">
            {Object.values(filters).filter(v => v !== '').length} filter(s) active
          </span>
        )}
      </div>
    </div>
  );
}
