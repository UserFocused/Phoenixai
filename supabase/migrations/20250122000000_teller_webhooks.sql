-- Add fields to connected_accounts table for webhook handling
ALTER TABLE connected_accounts 
ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'connected',
ADD COLUMN IF NOT EXISTS disconnected_reason VARCHAR(100),
ADD COLUMN IF NOT EXISTS disconnected_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) DEFAULT 'pending',
ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS teller_enrollment_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS teller_account_id VARCHAR(100);

-- Add fields to transactions table for webhook handling
ALTER TABLE transactions 
ADD COLUMN IF NOT EXISTS teller_transaction_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS category VARCHAR(100),
ADD COLUMN IF NOT EXISTS subcategory VARCHAR(100),
ADD COLUMN IF NOT EXISTS merchant_name VARCHAR(255);

-- Create notifications table for user alerts
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_email VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  data JSONB,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for efficient notification queries
CREATE INDEX IF NOT EXISTS idx_notifications_user_email ON notifications(user_email);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Add RLS policies for notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (auth.jwt() ->> 'email' = user_email);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (auth.jwt() ->> 'email' = user_email);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_notifications_updated_at 
  BEFORE UPDATE ON notifications 
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON COLUMN connected_accounts.status IS 'Account connection status: connected, disconnected, pending';
COMMENT ON COLUMN connected_accounts.disconnected_reason IS 'Reason for disconnection from Teller webhook';
COMMENT ON COLUMN connected_accounts.verification_status IS 'Account verification status: pending, completed, expired';
COMMENT ON COLUMN connected_accounts.teller_enrollment_id IS 'Teller enrollment ID for webhook correlation';
COMMENT ON COLUMN connected_accounts.teller_account_id IS 'Teller account ID for webhook correlation';
COMMENT ON COLUMN transactions.teller_transaction_id IS 'Teller transaction ID for webhook correlation';
COMMENT ON COLUMN transactions.category IS 'Transaction category from Teller enrichment';
COMMENT ON COLUMN transactions.subcategory IS 'Transaction subcategory from Teller enrichment';
COMMENT ON COLUMN transactions.merchant_name IS 'Merchant name from Teller enrichment';
