-- Migration: Template-based pricing (giá theo mẫu tem)
-- Created: 2026-04-20

-- Tạo bảng giá theo mẫu tem
CREATE TABLE IF NOT EXISTS label_template_price_tiers (
  id SERIAL PRIMARY KEY,
  label_template_id INTEGER REFERENCES label_templates(id) ON DELETE CASCADE,
  min_quantity INTEGER NOT NULL,
  max_quantity INTEGER, -- NULL = không giới hạn trên
  unit_price DECIMAL(15,2) NOT NULL,
  total_price DECIMAL(15,2) NOT NULL,
  note TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT valid_quantity_range CHECK (min_quantity > 0 AND (max_quantity IS NULL OR max_quantity >= min_quantity)),
  CONSTRAINT valid_prices CHECK (unit_price >= 0 AND total_price >= 0)
);

CREATE INDEX IF NOT EXISTS idx_template_price_tiers_template ON label_template_price_tiers(label_template_id);
CREATE INDEX IF NOT EXISTS idx_template_price_tiers_quantity ON label_template_price_tiers(label_template_id, min_quantity, max_quantity);

-- Trigger cập nhật updated_at
CREATE OR REPLACE FUNCTION update_template_price_tiers_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_template_price_tiers_updated_at
  BEFORE UPDATE ON label_template_price_tiers
  FOR EACH ROW
  EXECUTE FUNCTION update_template_price_tiers_updated_at();

-- Thêm cột label_template_id vào order_items nếu chưa có
ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS label_template_id INTEGER REFERENCES label_templates(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_order_items_template ON order_items(label_template_id);
