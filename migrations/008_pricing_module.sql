-- Pricing Module Tables
-- Migration 008: Add pricing_materials, pricing_products, pricing_product_materials, pricing_fixed_prices

-- 1. Pricing Materials (vật tư in ấn)
CREATE TABLE IF NOT EXISTS pricing_materials (
  id                      SERIAL PRIMARY KEY,
  name                    VARCHAR(100)  NOT NULL UNIQUE,
  unit_type               VARCHAR(20)   NOT NULL DEFAULT 'm2', -- m2, m, sheet
  roll_widths             JSONB         NOT NULL DEFAULT '[]', -- [50, 60, 90, 130, 160] (cm)
  price_per_m2            DECIMAL(10,2) NOT NULL DEFAULT 0,
  off_width_surcharge_pct DECIMAL(5,2)  NOT NULL DEFAULT 0, -- % surcharge for lỡ khổ
  category                VARCHAR(50),  -- decal, pp, bạt, giấy, etc
  description             TEXT,
  active                  BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 2. Pricing Products (sản phẩm)
CREATE TABLE IF NOT EXISTS pricing_products (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL UNIQUE,
  description TEXT,
  category    VARCHAR(50),  -- menu, bảng hiệu, backdrop, standee, etc
  active      BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 3. Product-Material Junction (sản phẩm tương thích với vật tư nào)
CREATE TABLE IF NOT EXISTS pricing_product_materials (
  id          SERIAL PRIMARY KEY,
  product_id  INT NOT NULL REFERENCES pricing_products(id) ON DELETE CASCADE,
  material_id INT NOT NULL REFERENCES pricing_materials(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(product_id, material_id)
);

-- 4. Fixed Prices (giá cố định đã lưu)
CREATE TABLE IF NOT EXISTS pricing_fixed_prices (
  id          SERIAL PRIMARY KEY,
  product_id  INT           NOT NULL REFERENCES pricing_products(id) ON DELETE CASCADE,
  material_id INT           NOT NULL REFERENCES pricing_materials(id) ON DELETE CASCADE,
  width_cm    DECIMAL(8,2)  NOT NULL,
  height_cm   DECIMAL(8,2)  NOT NULL,
  quantity    INT           NOT NULL DEFAULT 1,
  final_price DECIMAL(12,2) NOT NULL,
  note        TEXT,
  created_by  INT           REFERENCES users(id),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_pricing_materials_category ON pricing_materials(category);
CREATE INDEX IF NOT EXISTS idx_pricing_materials_active ON pricing_materials(active);
CREATE INDEX IF NOT EXISTS idx_pricing_products_category ON pricing_products(category);
CREATE INDEX IF NOT EXISTS idx_pricing_products_active ON pricing_products(active);
CREATE INDEX IF NOT EXISTS idx_pricing_product_materials_product ON pricing_product_materials(product_id);
CREATE INDEX IF NOT EXISTS idx_pricing_product_materials_material ON pricing_product_materials(material_id);
CREATE INDEX IF NOT EXISTS idx_pricing_fixed_prices_product ON pricing_fixed_prices(product_id);
CREATE INDEX IF NOT EXISTS idx_pricing_fixed_prices_material ON pricing_fixed_prices(material_id);
CREATE INDEX IF NOT EXISTS idx_pricing_fixed_prices_lookup ON pricing_fixed_prices(product_id, material_id, width_cm, height_cm, quantity);

-- Sample data
INSERT INTO pricing_materials (name, unit_type, roll_widths, price_per_m2, off_width_surcharge_pct, category) VALUES
('Decal in KTS', 'm2', '[90, 100, 140, 150]', 25000, 30, 'decal'),
('PP in KTS', 'm2', '[90, 100, 140, 150]', 30000, 30, 'pp'),
('Bạt Hiflex', 'm2', '[50, 60, 90, 130, 160]', 35000, 30, 'bạt'),
('Giấy Couche 250gsm', 'm2', '[60, 90]', 40000, 20, 'giấy')
ON CONFLICT (name) DO NOTHING;

INSERT INTO pricing_products (name, category, description) VALUES
('Menu', 'menu', 'Menu nhà hàng, quán ăn'),
('Bảng hiệu', 'bảng hiệu', 'Bảng hiệu cửa hàng'),
('Backdrop', 'backdrop', 'Backdrop sự kiện'),
('Standee', 'standee', 'Standee quảng cáo'),
('Poster', 'poster', 'Poster in ấn')
ON CONFLICT (name) DO NOTHING;

-- Link products to materials (Menu có thể dùng Decal, PP, Giấy)
INSERT INTO pricing_product_materials (product_id, material_id)
SELECT p.id, m.id
FROM pricing_products p
CROSS JOIN pricing_materials m
WHERE p.name = 'Menu' AND m.name IN ('Decal in KTS', 'PP in KTS', 'Giấy Couche 250gsm')
ON CONFLICT DO NOTHING;

-- Link Bảng hiệu với Decal, PP, Bạt
INSERT INTO pricing_product_materials (product_id, material_id)
SELECT p.id, m.id
FROM pricing_products p
CROSS JOIN pricing_materials m
WHERE p.name = 'Bảng hiệu' AND m.name IN ('Decal in KTS', 'PP in KTS', 'Bạt Hiflex')
ON CONFLICT DO NOTHING;

-- Link Backdrop với Bạt
INSERT INTO pricing_product_materials (product_id, material_id)
SELECT p.id, m.id
FROM pricing_products p
CROSS JOIN pricing_materials m
WHERE p.name = 'Backdrop' AND m.name = 'Bạt Hiflex'
ON CONFLICT DO NOTHING;

-- Link Standee với PP, Bạt
INSERT INTO pricing_product_materials (product_id, material_id)
SELECT p.id, m.id
FROM pricing_products p
CROSS JOIN pricing_materials m
WHERE p.name = 'Standee' AND m.name IN ('PP in KTS', 'Bạt Hiflex')
ON CONFLICT DO NOTHING;

-- Link Poster với Giấy, PP
INSERT INTO pricing_product_materials (product_id, material_id)
SELECT p.id, m.id
FROM pricing_products p
CROSS JOIN pricing_materials m
WHERE p.name = 'Poster' AND m.name IN ('Giấy Couche 250gsm', 'PP in KTS')
ON CONFLICT DO NOTHING;
