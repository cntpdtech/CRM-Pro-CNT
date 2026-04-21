-- Add product link for label templates
ALTER TABLE label_templates
  ADD COLUMN IF NOT EXISTS product_id INT REFERENCES pricing_products(id);

CREATE INDEX IF NOT EXISTS idx_label_templates_product_id ON label_templates(product_id);

-- Backfill product_id from existing product_name
INSERT INTO pricing_products (name, description, category)
SELECT DISTINCT lt.product_name, 'Backfilled from label_templates', 'label'
FROM label_templates lt
WHERE lt.product_name IS NOT NULL
  AND TRIM(lt.product_name) <> ''
  AND NOT EXISTS (
    SELECT 1 FROM pricing_products pp WHERE LOWER(pp.name) = LOWER(TRIM(lt.product_name))
  );

UPDATE label_templates lt
SET product_id = pp.id
FROM pricing_products pp
WHERE lt.product_id IS NULL
  AND lt.product_name IS NOT NULL
  AND TRIM(lt.product_name) <> ''
  AND LOWER(pp.name) = LOWER(TRIM(lt.product_name));

-- Ensure file table has strong constraints for template files
CREATE INDEX IF NOT EXISTS idx_label_files_template_type_current
ON label_files(label_template_id, file_type, is_current);
