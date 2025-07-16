import { createClient } from "@/lib/supabase/server";
import { UserWithProfile } from "@/lib/types/database";

export interface DealWithDetails {
  id: string;
  deal_name: string;
  description: string | null;
  estimated_value: number;
  currency: string;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'cancelled';
  priority: string | null;
  expected_close_date: string | null;
  expected_install_date: string | null;
  
  // Customer information
  end_customer_company: string;
  end_customer_contact_name: string | null;
  end_customer_email: string | null;
  end_customer_phone: string | null;
  end_customer_address: string;
  end_customer_postcode: string;
  end_customer_country: string;
  
  // Project information
  project_name: string | null;
  project_description: string | null;
  project_timeline: string | null;
  
  // Eligibility information
  eligibility_criteria: string[] | null;
  eligibility_details: string | null;
  
  // Government/tender flags
  is_government_tender: boolean;
  is_open_procurement: boolean;
  tender_reference: string | null;
  
  // Workflow information
  reseller_id: string;
  submitted_by_id: string;
  assigned_reviewer_id: string | null;
  approved_by: string | null;
  rejected_by: string | null;
  
  // Timestamps
  created_at: string;
  submitted_at: string | null;
  approved_at: string | null;
  rejected_at: string | null;
  
  // Related data
  reseller?: {
    email: string;
  };
  assigned_reviewer?: {
    email: string;
  };

  // Conflict information
  conflict_count?: number;
  has_high_risk_conflicts?: boolean;
  products?: DealProduct[];
  attachments?: DealAttachment[];
}

export interface DealProduct {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  pricing_tier: 'standard' | 'volume' | 'deal_registration';
  discount_percent: number;
  product?: {
    name: string;
    sku: string;
    description: string;
  };
}

export interface DealAttachment {
  id: string;
  filename: string;
  original_filename: string;
  file_size: number;
  mime_type: string;
  category: string;
  description: string | null;
  uploaded_by: string;
  created_at: string;
}

export interface DealFilters {
  status?: string[];
  reseller_id?: string;
  assigned_reviewer_id?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
  min_value?: number;
  max_value?: number;
}

export class DealService {
  async getDeals(user: UserWithProfile, filters?: DealFilters): Promise<DealWithDetails[]> {
    const supabase = await createClient();

    let query = supabase
      .from('deals')
      .select(`
        *,
        reseller:users!deals_reseller_id_fkey(email),
        assigned_reviewer:users!deals_assigned_reviewer_id_fkey(email)
      `);

    // Apply role-based filtering
    if (user.user_role === 'reseller') {
      query = query.eq('reseller_id', user.id);
    } else if (user.user_role === 'staff') {
      // Staff can see deals assigned to them or unassigned deals
      query = query.or(`assigned_reviewer_id.eq.${user.id},assigned_reviewer_id.is.null`);
    }
    // Admins can see all deals (no additional filtering)

    // Apply filters
    if (filters?.status && filters.status.length > 0) {
      query = query.in('status', filters.status);
    }
    
    if (filters?.reseller_id) {
      query = query.eq('reseller_id', filters.reseller_id);
    }
    
    if (filters?.assigned_reviewer_id) {
      query = query.eq('assigned_reviewer_id', filters.assigned_reviewer_id);
    }
    
    if (filters?.date_from) {
      query = query.gte('submitted_at', filters.date_from);
    }
    
    if (filters?.date_to) {
      query = query.lte('submitted_at', filters.date_to);
    }
    
    if (filters?.search) {
      query = query.or(`deal_name.ilike.%${filters.search}%,end_customer_company.ilike.%${filters.search}%`);
    }
    
    if (filters?.min_value) {
      query = query.gte('estimated_value', filters.min_value);
    }
    
    if (filters?.max_value) {
      query = query.lte('estimated_value', filters.max_value);
    }

    // Order by most recent first
    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) {
      console.error('Error fetching deals:', error);
      return [];
    }

    const deals = data || [];

    // Add conflict information for admin and staff users
    if (user.user_role === 'site_admin' || user.user_role === 'staff') {
      return await this.addConflictInfo(deals);
    }

    return deals;
  }

  async getDealById(dealId: string, user: UserWithProfile): Promise<DealWithDetails | null> {
    const supabase = await createClient();
    
    const query = supabase
      .from('deals')
      .select(`
        *,
        reseller:users!deals_reseller_id_fkey(email),
        assigned_reviewer:users!deals_assigned_reviewer_id_fkey(email)
      `)
      .eq('id', dealId)
      .single();

    const { data: deal, error } = await query;
    
    if (error || !deal) {
      return null;
    }

    // Check access permissions
    if (user.user_role === 'reseller' && deal.reseller_id !== user.id) {
      return null; // Resellers can only see their own deals
    }
    
    if (user.user_role === 'staff' && deal.assigned_reviewer_id !== user.id && deal.assigned_reviewer_id !== null) {
      return null; // Staff can only see deals assigned to them or unassigned deals
    }

    // Get deal products
    const { data: products } = await supabase
      .from('deal_products')
      .select(`
        *,
        product:products(name, sku, description)
      `)
      .eq('deal_id', dealId);

    // Get deal attachments
    const { data: attachments } = await supabase
      .from('deal_attachments')
      .select('*')
      .eq('deal_id', dealId);

    return {
      ...deal,
      products: products || [],
      attachments: attachments || []
    };
  }

  async updateDealStatus(
    dealId: string, 
    newStatus: DealWithDetails['status'], 
    user: UserWithProfile,
    comment?: string
  ): Promise<boolean> {
    const supabase = await createClient();
    
    // Get the current deal to check permissions
    const deal = await this.getDealById(dealId, user);
    if (!deal) return false;

    // Check if user can update this deal
    if (user.user_role === 'reseller' && deal.status !== 'draft') {
      return false; // Resellers can only edit draft deals
    }
    
    if (user.user_role === 'staff' && !['under_review', 'approved', 'rejected'].includes(newStatus)) {
      return false; // Staff can only review deals
    }

    const updateData: Record<string, unknown> = {
      status: newStatus,
      updated_at: new Date().toISOString()
    };

    // Set appropriate timestamps and user IDs based on status
    if (newStatus === 'under_review' && user.user_role === 'staff') {
      updateData.assigned_reviewer_id = user.id;
    } else if (newStatus === 'approved') {
      updateData.approved_by = user.id;
      updateData.approved_at = new Date().toISOString();
    } else if (newStatus === 'rejected') {
      updateData.rejected_by = user.id;
      updateData.rejected_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('deals')
      .update(updateData)
      .eq('id', dealId);

    if (error) {
      console.error('Error updating deal status:', error);
      return false;
    }

    // Add comment to deal history if provided
    if (comment) {
      await this.addDealComment(dealId, user.id, comment, `Status changed to ${newStatus}`);
    }

    return true;
  }

  async addDealComment(
    dealId: string, 
    userId: string, 
    comment: string, 
    action?: string
  ): Promise<boolean> {
    const supabase = await createClient();
    
    const { error } = await supabase
      .from('deal_comments')
      .insert({
        deal_id: dealId,
        user_id: userId,
        comment,
        action,
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error adding deal comment:', error);
      return false;
    }

    return true;
  }

  formatCurrency(value: number, currency: string = 'GBP'): string {
    const symbol = currency === 'GBP' ? '£' : '$';
    
    if (value >= 1000000) {
      return `${symbol}${(value / 1000000).toFixed(1)}M`;
    } else if (value >= 1000) {
      return `${symbol}${(value / 1000).toFixed(0)}k`;
    } else {
      return `${symbol}${value.toFixed(0)}`;
    }
  }

  getStatusColor(status: DealWithDetails['status']): string {
    switch (status) {
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'under_review': return 'bg-yellow-100 text-yellow-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'cancelled': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusIcon(status: DealWithDetails['status']): string {
    switch (status) {
      case 'draft': return '📝';
      case 'submitted': return '📤';
      case 'under_review': return '👀';
      case 'approved': return '✅';
      case 'rejected': return '❌';
      case 'cancelled': return '🚫';
      default: return '❓';
    }
  }

  /**
   * Add conflict information to deals
   */
  private async addConflictInfo(deals: DealWithDetails[]): Promise<DealWithDetails[]> {
    if (deals.length === 0) return deals;

    const supabase = await createClient();
    const dealIds = deals.map(d => d.id);

    // Get conflict counts for all deals
    const { data: conflicts, error } = await supabase
      .from('deal_conflicts')
      .select('primary_deal_id, conflicting_deal_id, confidence_score')
      .or(`primary_deal_id.in.(${dealIds.join(',')}),conflicting_deal_id.in.(${dealIds.join(',')})`)
      .eq('resolution_status', 'pending');

    if (error) {
      console.error('Error fetching conflict info:', error);
      return deals;
    }

    // Create conflict map
    const conflictMap = new Map<string, { count: number; hasHighRisk: boolean }>();

    conflicts?.forEach(conflict => {
      const primaryId = conflict.primary_deal_id;
      const conflictingId = conflict.conflicting_deal_id;
      const isHighRisk = conflict.confidence_score >= 0.7;

      // Update primary deal
      if (dealIds.includes(primaryId)) {
        const existing = conflictMap.get(primaryId) || { count: 0, hasHighRisk: false };
        conflictMap.set(primaryId, {
          count: existing.count + 1,
          hasHighRisk: existing.hasHighRisk || isHighRisk
        });
      }

      // Update conflicting deal
      if (dealIds.includes(conflictingId)) {
        const existing = conflictMap.get(conflictingId) || { count: 0, hasHighRisk: false };
        conflictMap.set(conflictingId, {
          count: existing.count + 1,
          hasHighRisk: existing.hasHighRisk || isHighRisk
        });
      }
    });

    // Add conflict info to deals
    return deals.map(deal => ({
      ...deal,
      conflict_count: conflictMap.get(deal.id)?.count || 0,
      has_high_risk_conflicts: conflictMap.get(deal.id)?.hasHighRisk || false
    }));
  }
}
