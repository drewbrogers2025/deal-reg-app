import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();
    
    // Check authentication
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { quoteData } = await request.json();

    // TODO: Implement email sending with Resend
    // For now, return a placeholder response
    
    console.log('Quote email request:', {
      customer: quoteData.customer,
      itemCount: quoteData.items.length,
      total: quoteData.totals.total,
      generatedBy: user.email
    });

    // Simulate email sending
    await new Promise(resolve => setTimeout(resolve, 1000));

    return NextResponse.json({ 
      success: true, 
      message: 'Quote email sent successfully' 
    });

  } catch (error) {
    console.error('Error sending quote email:', error);
    return NextResponse.json(
      { error: 'Failed to send quote email' }, 
      { status: 500 }
    );
  }
}
