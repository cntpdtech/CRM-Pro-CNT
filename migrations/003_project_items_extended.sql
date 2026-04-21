-- Add more fields to project_items table
ALTER TABLE project_items
ADD COLUMN IF NOT EXISTS location VARCHAR(255),
ADD COLUMN IF NOT EXISTS quantity VARCHAR(100),
ADD COLUMN IF NOT EXISTS due_date DATE,
ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(255),
ADD COLUMN IF NOT EXISTS description TEXT;

-- Update note field to store width and height for area calculation
COMMENT ON COLUMN project_items.note IS 'Format: width|height|description for area items';
