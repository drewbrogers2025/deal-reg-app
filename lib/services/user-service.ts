import { createClient } from '@/lib/supabase/server';
import { User, UserProfile, UserWithProfile, UserRole, UserStatus } from '@/lib/types/database';

export class UserService {
  /**
   * Get user by ID with profile information
   */
  static async getUserById(userId: string): Promise<UserWithProfile | null> {
    const supabase = await createClient();
    
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError || !user) {
      return null;
    }

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();

    return {
      ...user,
      profile: profile || undefined
    };
  }

  /**
   * Get current authenticated user with profile
   */
  static async getCurrentUser(): Promise<UserWithProfile | null> {
    const supabase = await createClient();
    
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return null;

    return this.getUserById(authUser.id);
  }

  /**
   * Create or update user record when they sign up
   */
  static async createUserRecord(authUserId: string, email: string, role: UserRole = 'reseller'): Promise<User | null> {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('users')
      .upsert({
        id: authUserId,
        email,
        user_role: role,
        status: 'pending' as UserStatus,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating user record:', error);
      return null;
    }

    return data;
  }

  /**
   * Create user profile
   */
  static async createUserProfile(
    userId: string, 
    profileData: Omit<UserProfile, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  ): Promise<UserProfile | null> {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from('user_profiles')
      .insert({
        user_id: userId,
        ...profileData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating user profile:', error);
      return null;
    }

    return data;
  }

  /**
   * Update user status (for approval workflow)
   */
  static async updateUserStatus(
    userId: string, 
    status: UserStatus, 
    approvedBy?: string,
    approvalNotes?: string
  ): Promise<boolean> {
    const supabase = await createClient();

    const updateData: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString()
    };

    if (status === 'approved' && approvedBy) {
      updateData.approved_at = new Date().toISOString();
      updateData.approved_by = approvedBy;
    }

    const { error: userError } = await supabase
      .from('users')
      .update(updateData)
      .eq('id', userId);

    if (userError) {
      console.error('Error updating user status:', userError);
      return false;
    }

    // Update profile with approval notes if provided
    if (approvalNotes) {
      const { error: profileError } = await supabase
        .from('user_profiles')
        .update({
          approval_notes: approvalNotes,
          approved_at: status === 'approved' ? new Date().toISOString() : null,
          approved_by: status === 'approved' ? approvedBy : null,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);

      if (profileError) {
        console.error('Error updating user profile:', profileError);
      }
    }

    return true;
  }

  /**
   * Get pending users for approval
   */
  static async getPendingUsers(): Promise<UserWithProfile[]> {
    const supabase = await createClient();

    const { data: users, error } = await supabase
      .from('users')
      .select(`
        *,
        profile:user_profiles(*)
      `)
      .eq('status', 'pending')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching pending users:', error);
      return [];
    }

    return users.map(user => ({
      ...user,
      profile: user.profile?.[0] || undefined
    }));
  }

  /**
   * Check if user has required role
   */
  static async hasRole(userId: string, requiredRoles: UserRole[]): Promise<boolean> {
    const user = await this.getUserById(userId);
    return user ? requiredRoles.includes(user.user_role) : false;
  }

  /**
   * Check if user is approved
   */
  static async isUserApproved(userId: string): Promise<boolean> {
    const user = await this.getUserById(userId);
    return user?.status === 'approved';
  }

  /**
   * Update last login timestamp
   */
  static async updateLastLogin(userId: string): Promise<void> {
    const supabase = await createClient();

    await supabase
      .from('users')
      .update({
        last_login: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', userId);
  }

  /**
   * Get users by role
   */
  static async getUsersByRole(role: UserRole): Promise<UserWithProfile[]> {
    const supabase = await createClient();

    const { data: users, error } = await supabase
      .from('users')
      .select(`
        *,
        profile:user_profiles(*)
      `)
      .eq('user_role', role)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching users by role:', error);
      return [];
    }

    return users.map(user => ({
      ...user,
      profile: user.profile?.[0] || undefined
    }));
  }

  /**
   * Search users by email or name
   */
  static async searchUsers(query: string): Promise<UserWithProfile[]> {
    const supabase = await createClient();

    const { data: users, error } = await supabase
      .from('users')
      .select(`
        *,
        profile:user_profiles(*)
      `)
      .or(`email.ilike.%${query}%,profile.first_name.ilike.%${query}%,profile.last_name.ilike.%${query}%,profile.company_name.ilike.%${query}%`)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error searching users:', error);
      return [];
    }

    return users.map(user => ({
      ...user,
      profile: user.profile?.[0] || undefined
    }));
  }
}
