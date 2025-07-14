// Database types for the deal registration system
export type UserRole = 'site_admin' | 'staff' | 'reseller';
export type UserStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type DealStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'conflict_detected' | 'conflict_resolved';
export type DealPriority = 'low' | 'medium' | 'high' | 'urgent';
export type PricingTier = 'standard' | 'volume' | 'deal_registration';
export type ConflictResolution = 'pending' | 'winner_selected' | 'flat_pricing_applied' | 'both_approved' | 'both_rejected';
export type NotificationType = 'deal_submitted' | 'deal_approved' | 'deal_rejected' | 'conflict_detected' | 'conflict_resolved' | 'user_approved' | 'high_value_alert' | 'overdue_review';
export type AttachmentCategory = 'proof_of_eligibility' | 'tender_documents' | 'quotes' | 'technical_specs' | 'other';

export interface User {
  id: string;
  email: string;
  user_role: UserRole;
  status: UserStatus;
  created_at: string;
  updated_at: string;
  last_login?: string;
  created_by?: string;
  updated_by?: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  first_name: string;
  last_name: string;
  phone?: string;
  job_title?: string;
  company_name: string;
  company_address?: string;
  company_postcode?: string;
  company_country: string;
  company_website?: string;
  company_registration_number?: string;
  partner_level?: string;
  certifications?: string[];
  specializations?: string[];
  annual_revenue_band?: string;
  department?: string;
  manager_id?: string;
  approval_notes?: string;
  approved_at?: string;
  approved_by?: string;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string;
  category_id?: string;
  manufacturer?: string;
  model_number?: string;
  specifications?: Record<string, unknown>;
  list_price?: number;
  cost_price?: number;
  currency: string;
  is_active: boolean;
  requires_approval: boolean;
  volume_threshold_1: number;
  volume_threshold_2: number;
  volume_threshold_3: number;
  created_at: string;
  updated_at: string;
}

export interface PricingTierData {
  id: string;
  product_id: string;
  tier_type: PricingTier;
  base_discount_percent: number;
  volume_discount_1: number;
  volume_discount_2: number;
  volume_discount_3: number;
  min_quantity: number;
  max_quantity?: number;
  requires_approval: boolean;
  effective_from: string;
  effective_until?: string;
  is_active: boolean;
  created_at: string;
}

export interface Deal {
  id: string;
  deal_number: string;
  reseller_id: string;
  assigned_reviewer_id?: string;
  submitted_by_id: string;
  deal_name: string;
  description?: string;
  estimated_value?: number;
  currency: string;
  expected_close_date?: string;
  end_customer_company: string;
  end_customer_contact_name?: string;
  end_customer_email?: string;
  end_customer_phone?: string;
  end_customer_address: string;
  end_customer_postcode: string;
  end_customer_country: string;
  project_name?: string;
  project_description?: string;
  project_timeline?: string;
  competitors?: string[];
  current_solution?: string;
  decision_factors?: string[];
  is_government_tender: boolean;
  is_open_procurement: boolean;
  tender_reference?: string;
  status: DealStatus;
  priority: DealPriority;
  submitted_at?: string;
  reviewed_at?: string;
  approved_at?: string;
  approved_by?: string;
  rejection_reason?: string;
  has_conflicts: boolean;
  conflict_check_performed_at?: string;
  created_at: string;
  updated_at: string;
}

export interface DealProduct {
  id: string;
  deal_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  pricing_tier: PricingTier;
  discount_percent: number;
  is_override: boolean;
  override_reason?: string;
  override_approved_by?: string;
  override_approved_at?: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  deal_id?: string;
  conflict_id?: string;
  is_read: boolean;
  read_at?: string;
  email_sent: boolean;
  email_sent_at?: string;
  email_error?: string;
  created_at: string;
}

// Extended user type that includes profile information
export interface UserWithProfile extends User {
  profile?: UserProfile;
}

// Database response types
export interface DatabaseResponse<T> {
  data: T | null;
  error: unknown;
}

export interface DatabaseListResponse<T> {
  data: T[] | null;
  error: unknown;
  count?: number;
}
