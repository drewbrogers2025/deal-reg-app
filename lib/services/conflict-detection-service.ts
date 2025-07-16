import { createClient } from "@/lib/supabase/server";
import { UserWithProfile } from "@/lib/types/database";

export interface ConflictMatch {
  id: string;
  deal_name: string;
  reseller_id: string;
  reseller_company: string;
  end_customer_company: string;
  end_customer_postcode: string;
  estimated_value: number;
  submitted_at: string;
  status: string;
  similarity_score: number;
  conflict_reasons: string[];
}

export interface ConflictDetectionResult {
  hasConflicts: boolean;
  conflicts: ConflictMatch[];
  riskLevel: 'low' | 'medium' | 'high';
  recommendations: string[];
}

export interface DealConflict {
  id: string;
  deal_1_id: string;
  deal_2_id: string;
  conflict_type: string;
  confidence_score: number;
  resolution_status: string;
  detected_at: string;
  resolved_at?: string;
  resolution_notes?: string;
}

export class ConflictDetectionService {
  /**
   * Detect potential conflicts for a new deal submission
   */
  async detectConflicts(dealData: {
    deal_name: string;
    end_customer_company: string;
    end_customer_postcode: string;
    estimated_value: number;
    expected_close_date: string;
    reseller_id: string;
  }): Promise<ConflictDetectionResult> {
    const supabase = await createClient();

    // Get existing deals that could conflict
    const { data: existingDeals, error } = await supabase
      .from('deals')
      .select(`
        id,
        deal_name,
        reseller_id,
        end_customer_company,
        end_customer_postcode,
        estimated_value,
        submitted_at,
        status,
        expected_close_date,
        reseller:users!deals_reseller_id_fkey(
          profile:user_profiles(company_name)
        )
      `)
      .in('status', ['submitted', 'under_review', 'approved'])
      .neq('reseller_id', dealData.reseller_id); // Exclude deals from same reseller

    if (error) {
      console.error('Error fetching existing deals:', error);
      return {
        hasConflicts: false,
        conflicts: [],
        riskLevel: 'low',
        recommendations: []
      };
    }

    const conflicts: ConflictMatch[] = [];

    for (const deal of existingDeals || []) {
      const conflictReasons: string[] = [];
      let similarityScore = 0;

      // Check for exact customer match
      if (this.normalizeCompanyName(deal.end_customer_company) === 
          this.normalizeCompanyName(dealData.end_customer_company)) {
        conflictReasons.push('Same end customer company');
        similarityScore += 40;
      }

      // Check for postcode proximity (same area)
      if (this.arePostcodesNear(deal.end_customer_postcode, dealData.end_customer_postcode)) {
        conflictReasons.push('Same geographic area');
        similarityScore += 20;
      }

      // Check for similar deal names
      const nameSimilarity = this.calculateStringSimilarity(deal.deal_name, dealData.deal_name);
      if (nameSimilarity > 0.7) {
        conflictReasons.push('Similar deal name');
        similarityScore += Math.floor(nameSimilarity * 20);
      }

      // Check for similar deal values (within 20%)
      const valueDifference = Math.abs(deal.estimated_value - dealData.estimated_value) / 
                             Math.max(deal.estimated_value, dealData.estimated_value);
      if (valueDifference < 0.2) {
        conflictReasons.push('Similar deal value');
        similarityScore += 15;
      }

      // Check for overlapping timeframes
      if (this.areTimeframesOverlapping(deal.expected_close_date, dealData.expected_close_date)) {
        conflictReasons.push('Overlapping timeframes');
        similarityScore += 10;
      }

      // If we have any conflicts, add to the list
      if (conflictReasons.length > 0 && similarityScore >= 30) {
        conflicts.push({
          id: deal.id,
          deal_name: deal.deal_name,
          reseller_id: deal.reseller_id,
          reseller_company: 'Unknown', // TODO: Fix reseller company extraction
          end_customer_company: deal.end_customer_company,
          end_customer_postcode: deal.end_customer_postcode,
          estimated_value: deal.estimated_value,
          submitted_at: deal.submitted_at,
          status: deal.status,
          similarity_score: similarityScore,
          conflict_reasons: conflictReasons
        });
      }
    }

    // Sort conflicts by similarity score (highest first)
    conflicts.sort((a, b) => b.similarity_score - a.similarity_score);

    // Determine risk level
    let riskLevel: 'low' | 'medium' | 'high' = 'low';
    if (conflicts.length > 0) {
      const highestScore = conflicts[0].similarity_score;
      if (highestScore >= 70) {
        riskLevel = 'high';
      } else if (highestScore >= 50) {
        riskLevel = 'medium';
      } else {
        riskLevel = 'low';
      }
    }

    // Generate recommendations
    const recommendations = this.generateRecommendations(conflicts, riskLevel);

    return {
      hasConflicts: conflicts.length > 0,
      conflicts,
      riskLevel,
      recommendations
    };
  }

  /**
   * Create a conflict record in the database
   */
  async createConflictRecord(
    dealId: string,
    conflictingDealId: string,
    detectedBy: string,
    conflictReasons: string[],
    confidenceScore: number = 50
  ): Promise<boolean> {
    const supabase = await createClient();

    const { error } = await supabase
      .from('deal_conflicts')
      .insert({
        primary_deal_id: dealId,
        conflicting_deal_id: conflictingDealId,
        conflict_type: 'customer_overlap',
        confidence_score: confidenceScore,
        match_criteria: {
          reasons: conflictReasons,
          detected_by: detectedBy
        },
        resolution_status: 'pending',
        created_at: new Date().toISOString()
      });

    if (error) {
      console.error('Error creating conflict record:', error);
      return false;
    }

    return true;
  }

  /**
   * Get all active conflicts
   */
  async getActiveConflicts(user: UserWithProfile) {
    const supabase = await createClient();

    let query = supabase
      .from('deal_conflicts')
      .select(`
        *,
        primary_deal:deals!deal_conflicts_primary_deal_id_fkey(
          deal_name,
          reseller_id,
          end_customer_company,
          estimated_value,
          reseller:users!deals_reseller_id_fkey(
            profile:user_profiles(company_name)
          )
        ),
        conflicting_deal:deals!deal_conflicts_conflicting_deal_id_fkey(
          deal_name,
          reseller_id,
          end_customer_company,
          estimated_value,
          reseller:users!deals_reseller_id_fkey(
            profile:user_profiles(company_name)
          )
        )
      `)
      .in('resolution_status', ['pending', 'under_review']);

    // Apply role-based filtering
    if (user.user_role === 'reseller') {
      // Resellers can only see conflicts involving their deals
      query = query.or(`primary_deal.reseller_id.eq.${user.id},conflicting_deal.reseller_id.eq.${user.id}`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching conflicts:', error);
      return [];
    }

    return data || [];
  }

  /**
   * Normalize company names for comparison
   */
  private normalizeCompanyName(name: string): string {
    return name
      .toLowerCase()
      .replace(/[^\w\s]/g, '') // Remove special characters
      .replace(/\b(ltd|limited|inc|incorporated|corp|corporation|plc|llc)\b/g, '') // Remove company suffixes
      .replace(/\s+/g, ' ') // Normalize whitespace
      .trim();
  }

  /**
   * Check if postcodes are in the same area
   */
  private arePostcodesNear(postcode1: string, postcode2: string): boolean {
    if (!postcode1 || !postcode2) return false;
    
    // Extract the first part of UK postcodes (e.g., "SW1A" from "SW1A 1AA")
    const area1 = postcode1.replace(/\s+/g, '').substring(0, 4).toUpperCase();
    const area2 = postcode2.replace(/\s+/g, '').substring(0, 4).toUpperCase();
    
    return area1 === area2;
  }

  /**
   * Calculate string similarity using Levenshtein distance
   */
  private calculateStringSimilarity(str1: string, str2: string): number {
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const distance = this.levenshteinDistance(longer.toLowerCase(), shorter.toLowerCase());
    return (longer.length - distance) / longer.length;
  }

  /**
   * Calculate Levenshtein distance between two strings
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
    
    for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
    for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
    
    for (let j = 1; j <= str2.length; j++) {
      for (let i = 1; i <= str1.length; i++) {
        const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
        matrix[j][i] = Math.min(
          matrix[j][i - 1] + 1,
          matrix[j - 1][i] + 1,
          matrix[j - 1][i - 1] + indicator
        );
      }
    }
    
    return matrix[str2.length][str1.length];
  }

  /**
   * Check if timeframes overlap
   */
  private areTimeframesOverlapping(date1: string, date2: string): boolean {
    if (!date1 || !date2) return false;
    
    const d1 = new Date(date1);
    const d2 = new Date(date2);
    const diffDays = Math.abs(d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24);
    
    // Consider overlapping if within 30 days
    return diffDays <= 30;
  }

  /**
   * Generate recommendations based on conflicts
   */
  private generateRecommendations(conflicts: ConflictMatch[], riskLevel: string): string[] {
    const recommendations: string[] = [];

    if (conflicts.length === 0) {
      recommendations.push('No conflicts detected. Deal can proceed normally.');
      return recommendations;
    }

    if (riskLevel === 'high') {
      recommendations.push('High conflict risk detected. Manual review required before approval.');
      recommendations.push('Contact the conflicting reseller to discuss deal coordination.');
      recommendations.push('Consider implementing a joint approach or deal splitting.');
    } else if (riskLevel === 'medium') {
      recommendations.push('Moderate conflict risk. Review recommended before proceeding.');
      recommendations.push('Verify end customer details and project scope.');
      recommendations.push('Consider reaching out to the other reseller for clarification.');
    } else {
      recommendations.push('Low conflict risk. Monitor for updates.');
      recommendations.push('Proceed with caution and keep documentation updated.');
    }

    // Add specific recommendations based on conflict reasons
    const allReasons = conflicts.flatMap(c => c.conflict_reasons);
    if (allReasons.includes('Same end customer company')) {
      recommendations.push('Verify if this is the same project or a different initiative.');
    }
    if (allReasons.includes('Similar deal value')) {
      recommendations.push('Confirm project scope and budget allocation.');
    }

    return recommendations;
  }

  /**
   * Get all conflicts for a specific deal
   */
  async getConflictsForDeal(dealId: string): Promise<DealConflict[]> {
    const supabase = await createClient();

    // Get conflicts where this deal is involved
    const { data: conflicts, error } = await supabase
      .from('deal_conflicts')
      .select(`
        id,
        deal_1_id,
        deal_2_id,
        conflict_type,
        confidence_score,
        resolution_status,
        detected_at,
        resolved_at,
        resolution_notes,
        deal_1:deals!deal_conflicts_deal_1_id_fkey(
          id,
          deal_name,
          end_customer_company,
          estimated_value,
          status
        ),
        deal_2:deals!deal_conflicts_deal_2_id_fkey(
          id,
          deal_name,
          end_customer_company,
          estimated_value,
          status
        )
      `)
      .or(`deal_1_id.eq.${dealId},deal_2_id.eq.${dealId}`)
      .eq('resolution_status', 'pending');

    if (error) {
      console.error('Error fetching conflicts for deal:', error);
      return [];
    }

    return conflicts || [];
  }
}
