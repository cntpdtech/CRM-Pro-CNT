-- Add materials table
CREATE TABLE IF NOT EXISTS materials (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL UNIQUE,
  description TEXT,
  active      BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Add material_id to label_templates
ALTER TABLE label_templates ADD COLUMN IF NOT EXISTS material_id INT REFERENCES materials(id);

-- Create index
CREATE INDEX IF NOT EXISTS idx_label_templates_material_id ON label_templates(material_id);

-- Insert default materials from existing data
INSERT INTO materials (name)
SELECT DISTINCT material_type
FROM label_templates
WHERE material_type IS NOT NULL AND material_type != ''
ON CONFLICT (name) DO NOTHING;

-- Update label_templates to use material_id
UPDATE label_templates lt
SET material_id = m.id
FROM materials m
WHERE lt.material_type = m.name;
