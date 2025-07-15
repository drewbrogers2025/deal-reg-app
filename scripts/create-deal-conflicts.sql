-- Create deal_conflicts table for tracking conflicting deals
CREATE TABLE IF NOT EXISTS deal_conflicts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  conflicting_deal_id UUID NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
  detected_by UUID REFERENCES users(id),
  conflict_reasons TEXT[] NOT NULL DEFAULT '{}',
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending', 'under_review', 'resolved_winner_selected', 
    'resolved_both_approved', 'resolved_both_rejected', 'dismissed'
  )),
  resolution_notes TEXT,
  resolved_by UUID REFERENCES users(id),
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  -- Ensure we don't have duplicate conflict records
  UNIQUE(deal_id, conflicting_deal_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_deal_conflicts_deal_id ON deal_conflicts(deal_id);
CREATE INDEX IF NOT EXISTS idx_deal_conflicts_conflicting_deal_id ON deal_conflicts(conflicting_deal_id);
CREATE INDEX IF NOT EXISTS idx_deal_conflicts_status ON deal_conflicts(status);
CREATE INDEX IF NOT EXISTS idx_deal_conflicts_created_at ON deal_conflicts(created_at);

-- Create RLS policies for deal_conflicts
ALTER TABLE deal_conflicts ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view conflicts for deals they have access to
CREATE POLICY "Users can view deal conflicts for accessible deals" ON deal_conflicts
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM deals 
      WHERE deals.id = deal_conflicts.deal_id 
      AND (
        -- Resellers can see conflicts for their own deals
        (auth.jwt() ->> 'user_role' = 'reseller' AND deals.reseller_id = auth.uid()) OR
        -- Staff and admins can see all deal conflicts
        auth.jwt() ->> 'user_role' IN ('staff', 'site_admin')
      )
    ) OR
    EXISTS (
      SELECT 1 FROM deals 
      WHERE deals.id = deal_conflicts.conflicting_deal_id 
      AND (
        -- Resellers can see conflicts for their own deals
        (auth.jwt() ->> 'user_role' = 'reseller' AND deals.reseller_id = auth.uid()) OR
        -- Staff and admins can see all deal conflicts
        auth.jwt() ->> 'user_role' IN ('staff', 'site_admin')
      )
    )
  );

-- Policy: Staff and admins can create conflict records
CREATE POLICY "Staff and admins can create deal conflicts" ON deal_conflicts
  FOR INSERT WITH CHECK (
    auth.jwt() ->> 'user_role' IN ('staff', 'site_admin')
  );

-- Policy: Staff and admins can update conflict records
CREATE POLICY "Staff and admins can update deal conflicts" ON deal_conflicts
  FOR UPDATE USING (
    auth.jwt() ->> 'user_role' IN ('staff', 'site_admin')
  );

-- Add helpful comments
COMMENT ON TABLE deal_conflicts IS 'Tracks conflicts between deals from different resellers';
COMMENT ON COLUMN deal_conflicts.conflict_reasons IS 'Array of reasons why these deals conflict (e.g., same customer, similar scope)';
COMMENT ON COLUMN deal_conflicts.status IS 'Current status of the conflict resolution process';
COMMENT ON COLUMN deal_conflicts.resolution_notes IS 'Notes about how the conflict was resolved';

-- Create a function to automatically detect conflicts when a deal is submitted
CREATE OR REPLACE FUNCTION detect_deal_conflicts()
RETURNS TRIGGER AS $$
DECLARE
  conflict_record RECORD;
  existing_deal RECORD;
BEGIN
  -- Only check for conflicts when deal is submitted (not draft)
  IF NEW.status = 'submitted' AND (OLD.status IS NULL OR OLD.status = 'draft') THEN
    
    -- Look for potential conflicts with existing deals
    FOR existing_deal IN 
      SELECT id, deal_name, end_customer_company, end_customer_postcode, estimated_value
      FROM deals 
      WHERE id != NEW.id 
        AND reseller_id != NEW.reseller_id 
        AND status IN ('submitted', 'under_review', 'approved')
        AND (
          -- Same customer company (normalized)
          LOWER(REGEXP_REPLACE(end_customer_company, '[^a-zA-Z0-9\s]', '', 'g')) = 
          LOWER(REGEXP_REPLACE(NEW.end_customer_company, '[^a-zA-Z0-9\s]', '', 'g'))
          OR
          -- Similar postcode area (first 4 characters)
          UPPER(SUBSTRING(REGEXP_REPLACE(end_customer_postcode, '\s', '', 'g'), 1, 4)) = 
          UPPER(SUBSTRING(REGEXP_REPLACE(NEW.end_customer_postcode, '\s', '', 'g'), 1, 4))
        )
    LOOP
      -- Create conflict record if one doesn't already exist
      INSERT INTO deal_conflicts (
        deal_id,
        conflicting_deal_id,
        detected_by,
        conflict_reasons,
        status
      ) VALUES (
        NEW.id,
        existing_deal.id,
        NEW.reseller_id, -- The submitter detected the conflict
        ARRAY['Automatic detection: potential customer overlap'],
        'pending'
      )
      ON CONFLICT (deal_id, conflicting_deal_id) DO NOTHING;
      
      -- Also create the reverse relationship
      INSERT INTO deal_conflicts (
        deal_id,
        conflicting_deal_id,
        detected_by,
        conflict_reasons,
        status
      ) VALUES (
        existing_deal.id,
        NEW.id,
        NEW.reseller_id,
        ARRAY['Automatic detection: potential customer overlap'],
        'pending'
      )
      ON CONFLICT (deal_id, conflicting_deal_id) DO NOTHING;
      
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to automatically detect conflicts
DROP TRIGGER IF EXISTS trigger_detect_deal_conflicts ON deals;
CREATE TRIGGER trigger_detect_deal_conflicts
  AFTER INSERT OR UPDATE ON deals
  FOR EACH ROW
  EXECUTE FUNCTION detect_deal_conflicts();

-- Create a view for easy conflict reporting
CREATE OR REPLACE VIEW deal_conflicts_summary AS
SELECT 
  dc.id,
  dc.status,
  dc.conflict_reasons,
  dc.created_at,
  dc.resolved_at,
  d1.deal_name as deal_1_name,
  d1.end_customer_company as deal_1_customer,
  d1.estimated_value as deal_1_value,
  u1.profile->>'company_name' as reseller_1_company,
  d2.deal_name as deal_2_name,
  d2.end_customer_company as deal_2_customer,
  d2.estimated_value as deal_2_value,
  u2.profile->>'company_name' as reseller_2_company
FROM deal_conflicts dc
JOIN deals d1 ON dc.deal_id = d1.id
JOIN deals d2 ON dc.conflicting_deal_id = d2.id
LEFT JOIN users u1 ON d1.reseller_id = u1.id
LEFT JOIN users u2 ON d2.reseller_id = u2.id
ORDER BY dc.created_at DESC;
