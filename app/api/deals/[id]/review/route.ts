import { createClient } from "@/lib/supabase/server";
import { UserService } from "@/lib/services/user-service";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: dealId } = await params;
    const { action, comment } = await request.json();

    // Validate action
    if (!['assign', 'approve', 'reject'].includes(action)) {
      return NextResponse.json(
        { success: false, error: 'Invalid action' },
        { status: 400 }
      );
    }

    // Get current user
    const user = await UserService.getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Check if user has permission to review deals
    if (!['staff', 'site_admin'].includes(user.user_role)) {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    const supabase = await createClient();

    // Get the current deal to validate state
    const { data: deal, error: dealError } = await supabase
      .from('deals')
      .select('id, status, assigned_reviewer_id, reseller_id')
      .eq('id', dealId)
      .single();

    if (dealError || !deal) {
      return NextResponse.json(
        { success: false, error: 'Deal not found' },
        { status: 404 }
      );
    }

    // Validate that the deal can be reviewed
    if (!['submitted', 'under_review'].includes(deal.status)) {
      return NextResponse.json(
        { success: false, error: 'Deal is not in a reviewable state' },
        { status: 400 }
      );
    }

    let updateData: Record<string, unknown>;
    let activityType = '';
    let activityDescription = '';

    switch (action) {
      case 'assign':
        // Assign the deal to the current user
        updateData = {
          assigned_reviewer_id: user.id,
          status: 'under_review',
          updated_at: new Date().toISOString()
        };
        activityType = 'assigned';
        activityDescription = `Deal assigned to ${user.profile?.first_name ? `${user.profile.first_name} ${user.profile.last_name}` : user.email} for review`;
        break;

      case 'approve':
        // Approve the deal
        updateData = {
          status: 'approved',
          approved_at: new Date().toISOString(),
          approved_by: user.id,
          updated_at: new Date().toISOString()
        };
        if (!deal.assigned_reviewer_id) {
          updateData.assigned_reviewer_id = user.id;
        }
        activityType = 'approved';
        activityDescription = `Deal approved by ${user.profile?.first_name ? `${user.profile.first_name} ${user.profile.last_name}` : user.email}`;
        break;

      case 'reject':
        // Reject the deal
        updateData = {
          status: 'rejected',
          rejected_at: new Date().toISOString(),
          rejected_by: user.id,
          updated_at: new Date().toISOString()
        };
        if (!deal.assigned_reviewer_id) {
          updateData.assigned_reviewer_id = user.id;
        }
        activityType = 'rejected';
        activityDescription = `Deal rejected by ${user.profile?.first_name ? `${user.profile.first_name} ${user.profile.last_name}` : user.email}`;
        break;

      default:
        return NextResponse.json(
          { success: false, error: 'Invalid action' },
          { status: 400 }
        );
    }

    // Update the deal
    const { error: updateError } = await supabase
      .from('deals')
      .update(updateData)
      .eq('id', dealId);

    if (updateError) {
      console.error('Error updating deal:', updateError);
      return NextResponse.json(
        { success: false, error: 'Failed to update deal' },
        { status: 500 }
      );
    }

    // Add activity log entry
    const { error: activityError } = await supabase
      .from('deal_activities')
      .insert({
        deal_id: dealId,
        user_id: user.id,
        activity_type: activityType,
        description: activityDescription,
        comment: comment || null,
        created_at: new Date().toISOString()
      });

    if (activityError) {
      console.error('Error creating activity log:', activityError);
      // Don't fail the request for activity log errors
    }

    // TODO: Send notification to reseller about status change
    // This would typically involve sending an email or in-app notification

    return NextResponse.json({
      success: true,
      message: `Deal ${action}d successfully`,
      data: {
        dealId,
        newStatus: updateData.status,
        action,
        comment
      }
    });

  } catch (error) {
    console.error('Error in deal review API:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
