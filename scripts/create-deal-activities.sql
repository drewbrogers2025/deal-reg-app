-- Create deal_activities table for tracking deal status changes and comments
CREATE TABLE IF NOT EXISTS deal_activities (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type VARCHAR(50) NOT NULL CHECK (activity_type IN (
    'created', 'submitted', 'assigned', 'under_review', 
    'approved', 'rejected', 'cancelled', 'comment_added'
  )),
  description TEXT NOT NULL,
  comment TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_deal_activities_deal_id ON deal_activities(deal_id);
CREATE INDEX IF NOT EXISTS idx_deal_activities_user_id ON deal_activities(user_id);
CREATE INDEX IF NOT EXISTS idx_deal_activities_activity_type ON deal_activities(activity_type);
CREATE INDEX IF NOT EXISTS idx_deal_activities_created_at ON deal_activities(created_at);

-- Create RLS policies for deal_activities
ALTER TABLE deal_activities ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view activities for deals they have access to
CREATE POLICY "Users can view deal activities for accessible deals" ON deal_activities
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM deals 
      WHERE deals.id = deal_activities.deal_id 
      AND (
        -- Resellers can see activities for their own deals
        (auth.jwt() ->> 'user_role' = 'reseller' AND deals.reseller_id = auth.uid()) OR
        -- Staff and admins can see all deal activities
        auth.jwt() ->> 'user_role' IN ('staff', 'site_admin')
      )
    )
  );

-- Policy: Staff and admins can insert activities
CREATE POLICY "Staff and admins can create deal activities" ON deal_activities
  FOR INSERT WITH CHECK (
    auth.jwt() ->> 'user_role' IN ('staff', 'site_admin') AND
    user_id = auth.uid()
  );

-- Policy: Users can update their own activities (for editing comments)
CREATE POLICY "Users can update their own activities" ON deal_activities
  FOR UPDATE USING (
    user_id = auth.uid() AND
    auth.jwt() ->> 'user_role' IN ('staff', 'site_admin')
  );

-- Add some helpful comments
COMMENT ON TABLE deal_activities IS 'Tracks all activities and status changes for deals';
COMMENT ON COLUMN deal_activities.activity_type IS 'Type of activity: created, submitted, assigned, approved, rejected, etc.';
COMMENT ON COLUMN deal_activities.description IS 'Human-readable description of the activity';
COMMENT ON COLUMN deal_activities.comment IS 'Optional comment from the user performing the activity';
COMMENT ON COLUMN deal_activities.metadata IS 'Additional structured data about the activity';

-- Create a function to automatically log deal status changes
CREATE OR REPLACE FUNCTION log_deal_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Only log if status actually changed
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO deal_activities (
      deal_id,
      user_id,
      activity_type,
      description,
      created_at
    ) VALUES (
      NEW.id,
      COALESCE(NEW.updated_by, auth.uid()),
      NEW.status,
      CASE NEW.status
        WHEN 'submitted' THEN 'Deal submitted for review'
        WHEN 'under_review' THEN 'Deal is under review'
        WHEN 'approved' THEN 'Deal approved'
        WHEN 'rejected' THEN 'Deal rejected'
        WHEN 'cancelled' THEN 'Deal cancelled'
        ELSE 'Deal status changed to ' || NEW.status
      END,
      NOW()
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically log status changes
DROP TRIGGER IF EXISTS trigger_log_deal_status_change ON deals;
CREATE TRIGGER trigger_log_deal_status_change
  AFTER UPDATE ON deals
  FOR EACH ROW
  EXECUTE FUNCTION log_deal_status_change();

-- Add updated_by column to deals table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'deals' AND column_name = 'updated_by'
  ) THEN
    ALTER TABLE deals ADD COLUMN updated_by UUID REFERENCES users(id);
  END IF;
END $$;
