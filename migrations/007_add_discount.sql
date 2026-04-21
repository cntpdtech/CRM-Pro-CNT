-- Add discount field to project_items for price adjustment
ALTER TABLE project_items
ADD COLUMN IF NOT EXISTS discount NUMERIC(15,2) DEFAULT 0;

COMMENT ON COLUMN project_items.discount IS 'Discount amount (VNĐ). Final price = (area × unit_price) - discount';
