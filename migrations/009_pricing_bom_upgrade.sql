-- Pricing Module BOM Upgrade
-- Migration 009: Add services, recipes, recipe_steps, upgrade materials for sheet pricing

-- 1. Add sheet pricing fields to pricing_materials
ALTER TABLE pricing_materials ADD COLUMN IF NOT EXISTS material_type VARCHAR(20) DEFAULT 'roll'; -- 'roll' or 'sheet'
ALTER TABLE pricing_materials ADD COLUMN IF NOT EXISTS sheet_width_cm DECIMAL(8,2); -- For sheet materials
ALTER TABLE pricing_materials ADD COLUMN IF NOT EXISTS sheet_height_cm DECIMAL(8,2); -- For sheet materials
ALTER TABLE pricing_materials ADD COLUMN IF NOT EXISTS sheet_price DECIMAL(10,2); -- Purchase price per sheet
ALTER TABLE pricing_materials ADD COLUMN IF NOT EXISTS price_per_m2_calculated DECIMAL(10,2); -- Auto-calculated from sheet_price

COMMENT ON COLUMN pricing_materials.material_type IS 'roll: cuộn (decal, pp, bạt), sheet: tấm (fomex, mica, gỗ)';
COMMENT ON COLUMN pricing_materials.sheet_price IS 'Giá nhập/tấm (cho material_type=sheet)';
COMMENT ON COLUMN pricing_materials.price_per_m2_calculated IS 'Giá/m² tự động tính = sheet_price / (sheet_width * sheet_height / 10000)';

-- 2. Pricing Services (gia công)
CREATE TABLE IF NOT EXISTS pricing_services (
  id                SERIAL PRIMARY KEY,
  name              VARCHAR(100)  NOT NULL UNIQUE,
  description       TEXT,
  category          VARCHAR(50),  -- cán màng, cắt laser, cắt cnc, khắc, etc
  price_per_m2      DECIMAL(10,2) NOT NULL DEFAULT 0,
  min_charge        DECIMAL(10,2) DEFAULT 0, -- Minimum charge for small jobs
  active            BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 3. Pricing Recipes (công thức sản xuất)
CREATE TABLE IF NOT EXISTS pricing_recipes (
  id                SERIAL PRIMARY KEY,
  product_id        INT NOT NULL REFERENCES pricing_products(id) ON DELETE CASCADE,
  name              VARCHAR(200) NOT NULL, -- "Menu Fomex 2 mặt cán màng"
  description       TEXT,
  profit_margin_pct DECIMAL(5,2) NOT NULL DEFAULT 200, -- % lợi nhuận
  min_area_m2       DECIMAL(8,4) DEFAULT 0.5, -- Diện tích tối thiểu tính theo m²
  fixed_price_under_min DECIMAL(10,2), -- Giá cố định nếu < min_area_m2
  active            BOOLEAN      NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, name)
);

-- 4. Recipe Steps (các bước trong công thức)
CREATE TABLE IF NOT EXISTS pricing_recipe_steps (
  id                SERIAL PRIMARY KEY,
  recipe_id         INT NOT NULL REFERENCES pricing_recipes(id) ON DELETE CASCADE,
  step_order        INT NOT NULL DEFAULT 1,
  step_type         VARCHAR(20) NOT NULL, -- 'material' or 'service'
  material_id       INT REFERENCES pricing_materials(id) ON DELETE CASCADE,
  service_id        INT REFERENCES pricing_services(id) ON DELETE CASCADE,
  quantity_multiplier DECIMAL(8,2) DEFAULT 1, -- Số lần (VD: in 2 mặt = 2)
  note              TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (step_type = 'material' AND material_id IS NOT NULL AND service_id IS NULL) OR
    (step_type = 'service' AND service_id IS NOT NULL AND material_id IS NULL)
  )
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pricing_services_category ON pricing_services(category);
CREATE INDEX IF NOT EXISTS idx_pricing_services_active ON pricing_services(active);
CREATE INDEX IF NOT EXISTS idx_pricing_recipes_product ON pricing_recipes(product_id);
CREATE INDEX IF NOT EXISTS idx_pricing_recipes_active ON pricing_recipes(active);
CREATE INDEX IF NOT EXISTS idx_pricing_recipe_steps_recipe ON pricing_recipe_steps(recipe_id);
CREATE INDEX IF NOT EXISTS idx_pricing_recipe_steps_order ON pricing_recipe_steps(recipe_id, step_order);

-- Sample services
INSERT INTO pricing_services (name, category, price_per_m2, min_charge, description) VALUES
('Cán màng bóng', 'cán màng', 15000, 20000, 'Cán màng bóng bảo vệ bề mặt'),
('Cán màng mờ', 'cán màng', 18000, 25000, 'Cán màng mờ cao cấp'),
('Cắt laser', 'cắt', 80000, 50000, 'Cắt laser chính xác'),
('Cắt CNC', 'cắt', 60000, 40000, 'Cắt CNC tốc độ cao'),
('Khắc laser', 'khắc', 100000, 60000, 'Khắc laser chi tiết')
ON CONFLICT (name) DO NOTHING;

-- Sample sheet materials (Fomex, Mica)
INSERT INTO pricing_materials (name, material_type, sheet_width_cm, sheet_height_cm, sheet_price, category, description) VALUES
('Fomex 5mm', 'sheet', 122, 244, 180000, 'fomex', 'Tấm Fomex 5mm 1.22x2.44m'),
('Mica trong 2mm', 'sheet', 122, 244, 615000, 'mica', 'Tấm Mica trong 2mm 1.22x2.44m'),
('Mica trắng 2mm', 'sheet', 122, 244, 580000, 'mica', 'Tấm Mica trắng 2mm 1.22x2.44m')
ON CONFLICT (name) DO NOTHING;

-- Update calculated price_per_m2 for sheet materials
UPDATE pricing_materials
SET price_per_m2_calculated = sheet_price / ((sheet_width_cm * sheet_height_cm) / 10000)
WHERE material_type = 'sheet' AND sheet_price IS NOT NULL AND sheet_width_cm IS NOT NULL AND sheet_height_cm IS NOT NULL;

-- Sample recipe: Menu Fomex 2 mặt
DO $$
DECLARE
  v_product_id INT;
  v_recipe_id INT;
  v_decal_id INT;
  v_fomex_id INT;
  v_can_mang_id INT;
  v_cat_cnc_id INT;
BEGIN
  -- Get IDs
  SELECT id INTO v_product_id FROM pricing_products WHERE name = 'Menu' LIMIT 1;
  SELECT id INTO v_decal_id FROM pricing_materials WHERE name = 'Decal in KTS' LIMIT 1;
  SELECT id INTO v_fomex_id FROM pricing_materials WHERE name = 'Fomex 5mm' LIMIT 1;
  SELECT id INTO v_can_mang_id FROM pricing_services WHERE name = 'Cán màng bóng' LIMIT 1;
  SELECT id INTO v_cat_cnc_id FROM pricing_services WHERE name = 'Cắt CNC' LIMIT 1;

  IF v_product_id IS NOT NULL AND v_decal_id IS NOT NULL AND v_fomex_id IS NOT NULL THEN
    -- Create recipe
    INSERT INTO pricing_recipes (product_id, name, description, profit_margin_pct, min_area_m2, fixed_price_under_min)
    VALUES (v_product_id, 'Menu Fomex 2 mặt cán màng', 'In decal 2 mặt + Fomex 5mm + Cán màng + Cắt CNC', 200, 0.5, 150000)
    RETURNING id INTO v_recipe_id;

    -- Add steps
    INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, material_id, quantity_multiplier, note) VALUES
    (v_recipe_id, 1, 'material', v_decal_id, 2, 'In decal 2 mặt');

    INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, material_id, quantity_multiplier, note) VALUES
    (v_recipe_id, 2, 'material', v_fomex_id, 1, 'Tấm Fomex 5mm');

    IF v_can_mang_id IS NOT NULL THEN
      INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, service_id, quantity_multiplier, note) VALUES
      (v_recipe_id, 3, 'service', v_can_mang_id, 2, 'Cán màng 2 mặt');
    END IF;

    IF v_cat_cnc_id IS NOT NULL THEN
      INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, service_id, quantity_multiplier, note) VALUES
      (v_recipe_id, 4, 'service', v_cat_cnc_id, 1, 'Cắt CNC thành phẩm');
    END IF;
  END IF;
END $$;

-- Sample recipe: Menu Fomex 1 mặt
DO $$
DECLARE
  v_product_id INT;
  v_recipe_id INT;
  v_decal_id INT;
  v_fomex_id INT;
  v_can_mang_id INT;
  v_cat_cnc_id INT;
BEGIN
  SELECT id INTO v_product_id FROM pricing_products WHERE name = 'Menu' LIMIT 1;
  SELECT id INTO v_decal_id FROM pricing_materials WHERE name = 'Decal in KTS' LIMIT 1;
  SELECT id INTO v_fomex_id FROM pricing_materials WHERE name = 'Fomex 5mm' LIMIT 1;
  SELECT id INTO v_can_mang_id FROM pricing_services WHERE name = 'Cán màng bóng' LIMIT 1;
  SELECT id INTO v_cat_cnc_id FROM pricing_services WHERE name = 'Cắt CNC' LIMIT 1;

  IF v_product_id IS NOT NULL AND v_decal_id IS NOT NULL AND v_fomex_id IS NOT NULL THEN
    INSERT INTO pricing_recipes (product_id, name, description, profit_margin_pct, min_area_m2, fixed_price_under_min)
    VALUES (v_product_id, 'Menu Fomex 1 mặt cán màng', 'In decal 1 mặt + Fomex 5mm + Cán màng + Cắt CNC', 200, 0.5, 100000)
    RETURNING id INTO v_recipe_id;

    INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, material_id, quantity_multiplier, note) VALUES
    (v_recipe_id, 1, 'material', v_decal_id, 1, 'In decal 1 mặt');

    INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, material_id, quantity_multiplier, note) VALUES
    (v_recipe_id, 2, 'material', v_fomex_id, 1, 'Tấm Fomex 5mm');

    IF v_can_mang_id IS NOT NULL THEN
      INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, service_id, quantity_multiplier, note) VALUES
      (v_recipe_id, 3, 'service', v_can_mang_id, 1, 'Cán màng 1 mặt');
    END IF;

    IF v_cat_cnc_id IS NOT NULL THEN
      INSERT INTO pricing_recipe_steps (recipe_id, step_order, step_type, service_id, quantity_multiplier, note) VALUES
      (v_recipe_id, 4, 'service', v_cat_cnc_id, 1, 'Cắt CNC thành phẩm');
    END IF;
  END IF;
END $$;
