-- Add unit_price field to project_items for automatic total calculation
ALTER TABLE project_items
ADD COLUMN IF NOT EXISTS unit_price NUMERIC(15,2) DEFAULT 0;

COMMENT ON COLUMN project_items.unit_price IS 'Unit price per m² or per item (VNĐ). Total = (width × height × count) × unit_price';
