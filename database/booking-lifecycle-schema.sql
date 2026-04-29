-- ============================================
-- BOOKING LIFECYCLE SCHEMA UPDATE
-- ============================================
-- Adds support for provider assignment and completion tracking
-- Run this in Supabase SQL Editor

-- Add new columns to bookings table
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS assigned_at TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS completed_at TIMESTAMPTZ;

-- Create index for faster queries on assigned bookings
CREATE INDEX IF NOT EXISTS idx_bookings_assigned_at ON bookings(assigned_at);
CREATE INDEX IF NOT EXISTS idx_bookings_completed_at ON bookings(completed_at);
CREATE INDEX IF NOT EXISTS idx_bookings_provider_id ON bookings(provider_id);

-- Verify provider_earnings table exists (should already exist from provider-management.sql)
-- If not, create it:
CREATE TABLE IF NOT EXISTS provider_earnings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id UUID NOT NULL REFERENCES service_providers(id) ON DELETE CASCADE,
  booking_id UUID NOT NULL,
  service_amount DECIMAL(10,2) NOT NULL,
  commission_amount DECIMAL(10,2) NOT NULL,
  provider_earning DECIMAL(10,2) NOT NULL,
  payment_status TEXT DEFAULT 'pending',
  paid_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index on provider_earnings for faster lookups
CREATE INDEX IF NOT EXISTS idx_earnings_booking_id ON provider_earnings(booking_id);

-- Add comment to document the schema changes
COMMENT ON COLUMN bookings.assigned_at IS 'Timestamp when provider was assigned to this booking';
COMMENT ON COLUMN bookings.completed_at IS 'Timestamp when booking was marked as completed';

-- ============================================
-- DONE! Schema updated successfully
-- ============================================
-- Next steps:
-- 1. Run this SQL in Supabase SQL Editor
-- 2. Verify columns were added: SELECT assigned_at, completed_at FROM bookings LIMIT 1;
-- 3. Proceed with backend API implementation
