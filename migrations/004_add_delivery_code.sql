-- Add delivery_code to delivery_records table
ALTER TABLE delivery_records
  ADD COLUMN IF NOT EXISTS delivery_code VARCHAR(50) UNIQUE;

-- Add index for delivery_code
CREATE INDEX IF NOT EXISTS idx_delivery_records_code ON delivery_records(delivery_code);

-- Add comment
COMMENT ON COLUMN delivery_records.delivery_code IS 'Auto-generated delivery code (GH-YYYYMMDD-XXX)';
