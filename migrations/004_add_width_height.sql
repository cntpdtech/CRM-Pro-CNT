-- Add width and height fields to project_items for area calculation
ALTER TABLE project_items
ADD COLUMN IF NOT EXISTS width NUMERIC(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS height NUMERIC(10,2) DEFAULT 0;

COMMENT ON COLUMN project_items.width IS 'Width in meters for area calculation';
COMMENT ON COLUMN project_items.height IS 'Height in meters for area calculation';
