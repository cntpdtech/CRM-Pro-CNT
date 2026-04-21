-- Migration 010: Laser CNC Pricing Module
-- Created: 2026-04-18

-- Laser materials table (vật liệu cắt laser/CNC)
CREATE TABLE IF NOT EXISTS laser_materials (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100),
  sheet_width_cm DECIMAL(8,2) NOT NULL,
  sheet_height_cm DECIMAL(8,2) NOT NULL,
  sheet_area_m2 DECIMAL(8,4) GENERATED ALWAYS AS ((sheet_width_cm * sheet_height_cm) / 10000) STORED,
  purchase_price DECIMAL(10,2) NOT NULL DEFAULT 0,
  sheet_price DECIMAL(10,2) GENERATED ALWAYS AS (purchase_price * 1.05) STORED,
  price_per_m2 DECIMAL(10,2) GENERATED ALWAYS AS ((purchase_price * 1.05) / ((sheet_width_cm * sheet_height_cm) / 10000)) STORED,
  cutting_price_per_m2 DECIMAL(10,2) NOT NULL DEFAULT 80000,
  cost_per_m2 DECIMAL(10,2) GENERATED ALWAYS AS (((purchase_price * 1.05) / ((sheet_width_cm * sheet_height_cm) / 10000)) + cutting_price_per_m2) STORED,
  profit_margin_pct DECIMAL(5,2) NOT NULL DEFAULT 65,
  selling_price_per_m2 DECIMAL(10,2) GENERATED ALWAYS AS ((((purchase_price * 1.05) / ((sheet_width_cm * sheet_height_cm) / 10000)) + cutting_price_per_m2) * (1 + profit_margin_pct / 100)) STORED,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_laser_materials_category ON laser_materials(category);
CREATE INDEX IF NOT EXISTS idx_laser_materials_active ON laser_materials(active);

-- Sample data
INSERT INTO laser_materials (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, profit_margin_pct) VALUES
('Mica trong 2mm', 'Mica', 122, 244, 615000, 80000, 65),
('Mica trắng 3mm', 'Mica', 122, 244, 750000, 80000, 65),
('Mica đen 5mm', 'Mica', 122, 244, 950000, 80000, 65),
('Alu 1.5mm', 'Nhôm', 120, 240, 850000, 100000, 70),
('Alu 2mm', 'Nhôm', 120, 240, 1100000, 100000, 70),
('Inox 304 1mm', 'Inox', 120, 240, 1200000, 120000, 75),
('Inox 304 1.5mm', 'Inox', 120, 240, 1650000, 120000, 75),
('Gỗ MDF 6mm', 'Gỗ', 122, 244, 280000, 60000, 60),
('Gỗ Ply 9mm', 'Gỗ', 122, 244, 420000, 60000, 60)
ON CONFLICT DO NOTHING;

COMMENT ON TABLE laser_materials IS 'Vật liệu cắt laser/CNC với tính toán giá tự động';
COMMENT ON COLUMN laser_materials.sheet_price IS 'Giá tấm = purchase_price × 1.05';
COMMENT ON COLUMN laser_materials.price_per_m2 IS 'Giá m² vật tư = sheet_price / sheet_area_m2';
COMMENT ON COLUMN laser_materials.cost_per_m2 IS 'Thành tiền = price_per_m2 + cutting_price_per_m2';
COMMENT ON COLUMN laser_materials.selling_price_per_m2 IS 'Giá khách = cost_per_m2 × (1 + profit_margin_pct/100)';
