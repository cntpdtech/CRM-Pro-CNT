-- Add count field to project_items for quantity calculation
ALTER TABLE project_items
ADD COLUMN IF NOT EXISTS count NUMERIC(10,2) DEFAULT 1;

COMMENT ON COLUMN project_items.count IS 'Number of pieces/sets for area calculation (width × height × count)';
