-- Add calculation fields to project_items table
ALTER TABLE project_items
ADD COLUMN IF NOT EXISTS unit_type VARCHAR(20) DEFAULT 'other', -- m2, m, other
ADD COLUMN IF NOT EXISTS width DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS height DECIMAL(10,2),
ADD COLUMN IF NOT EXISTS qty DECIMAL(10,2) DEFAULT 1,
ADD COLUMN IF NOT EXISTS unit_price DECIMAL(15,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS discount DECIMAL(15,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS subtotal DECIMAL(15,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS final_price DECIMAL(15,2) DEFAULT 0;

-- Update existing records to use qty from quantity field if exists
UPDATE project_items
SET qty = CASE
  WHEN quantity IS NOT NULL AND quantity ~ '^[0-9]+\.?[0-9]*$'
  THEN CAST(quantity AS DECIMAL(10,2))
  ELSE 1
END
WHERE qty IS NULL;

-- Update final_price from existing price field
UPDATE project_items
SET final_price = price
WHERE final_price = 0 AND price > 0;

COMMENT ON COLUMN project_items.unit_type IS 'Calculation type: m2 (width*height*qty*price), m (width*qty*price), other (qty*price)';
COMMENT ON COLUMN project_items.subtotal IS 'Calculated before discount';
COMMENT ON COLUMN project_items.final_price IS 'subtotal - discount';
