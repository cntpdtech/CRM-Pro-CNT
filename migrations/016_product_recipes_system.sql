-- Hệ thống quản lý công thức sản phẩm combo
-- Phân nhóm: In KTS, Dịch vụ, Vật tư
-- Đơn vị: Tất cả tính bằng mét (m)

-- ===== BẢNG 1: IN KTS (PRINTING SERVICES) =====
CREATE TABLE printing_services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100), -- 'Decal', 'PP', 'Canvas', 'Backlit', ...
  description TEXT,

  -- Giá gốc
  base_price_per_m2 NUMERIC(10,2) NOT NULL DEFAULT 0,

  -- Giá đại lý (làm tròn lên nghìn)
  dealer_price_per_m2 NUMERIC(10,2)
    GENERATED ALWAYS AS (
      CEIL(base_price_per_m2 / 1000) * 1000
    ) STORED,

  -- % lên giá khách lẻ
  retail_margin_pct NUMERIC(5,2) NOT NULL DEFAULT 30,

  -- Giá khách lẻ (làm tròn lên nghìn)
  retail_price_per_m2 NUMERIC(10,2)
    GENERATED ALWAYS AS (
      CEIL((base_price_per_m2 * (1 + retail_margin_pct / 100)) / 1000) * 1000
    ) STORED,

  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_printing_services_active ON printing_services(active);
CREATE INDEX idx_printing_services_category ON printing_services(category);

COMMENT ON TABLE printing_services IS 'Bảng giá in KTS (Printing Services)';
COMMENT ON COLUMN printing_services.base_price_per_m2 IS 'Giá gốc/m² (VNĐ)';
COMMENT ON COLUMN printing_services.dealer_price_per_m2 IS 'Giá đại lý/m² (làm tròn lên nghìn)';
COMMENT ON COLUMN printing_services.retail_price_per_m2 IS 'Giá khách lẻ/m² (làm tròn lên nghìn)';

-- ===== BẢNG 2: DỊCH VỤ (PROCESSING SERVICES) =====
CREATE TABLE processing_services (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100), -- 'Lamination', 'Cutting', 'Finishing', 'Framing', ...
  description TEXT,

  -- Loại giá
  price_type VARCHAR(20) NOT NULL DEFAULT 'per_m2', -- 'per_m2' hoặc 'fixed'

  -- Giá gốc
  base_price_per_m2 NUMERIC(10,2) DEFAULT 0,
  base_fixed_price NUMERIC(10,2) DEFAULT 0,

  -- Giá đại lý (làm tròn lên nghìn)
  dealer_price_per_m2 NUMERIC(10,2)
    GENERATED ALWAYS AS (
      CASE
        WHEN price_type = 'per_m2' THEN CEIL(base_price_per_m2 / 1000) * 1000
        ELSE 0
      END
    ) STORED,

  dealer_fixed_price NUMERIC(10,2)
    GENERATED ALWAYS AS (
      CASE
        WHEN price_type = 'fixed' THEN CEIL(base_fixed_price / 1000) * 1000
        ELSE 0
      END
    ) STORED,

  -- % lên giá khách lẻ
  retail_margin_pct NUMERIC(5,2) NOT NULL DEFAULT 30,

  -- Giá khách lẻ (làm tròn lên nghìn)
  retail_price_per_m2 NUMERIC(10,2)
    GENERATED ALWAYS AS (
      CASE
        WHEN price_type = 'per_m2' THEN CEIL((base_price_per_m2 * (1 + retail_margin_pct / 100)) / 1000) * 1000
        ELSE 0
      END
    ) STORED,

  retail_fixed_price NUMERIC(10,2)
    GENERATED ALWAYS AS (
      CASE
        WHEN price_type = 'fixed' THEN CEIL((base_fixed_price * (1 + retail_margin_pct / 100)) / 1000) * 1000
        ELSE 0
      END
    ) STORED,

  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_processing_services_active ON processing_services(active);
CREATE INDEX idx_processing_services_category ON processing_services(category);

COMMENT ON TABLE processing_services IS 'Bảng giá dịch vụ (Processing Services)';
COMMENT ON COLUMN processing_services.price_type IS 'Loại giá: per_m2 hoặc fixed';

-- ===== BẢNG 3: CÔNG THỨC SẢN PHẨM (PRODUCT RECIPES) =====
CREATE TABLE product_recipes (
  id SERIAL PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  category VARCHAR(100), -- 'Decal', 'Standee', 'Backdrop', ...

  -- Menu size (VD: "20x30" cho menu 20cm × 30cm)
  menu_size VARCHAR(50),

  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_product_recipes_active ON product_recipes(active);
CREATE INDEX idx_product_recipes_category ON product_recipes(category);

COMMENT ON TABLE product_recipes IS 'Công thức sản phẩm (kết hợp In + Dịch vụ + Vật tư)';
COMMENT ON COLUMN product_recipes.menu_size IS 'Kích thước menu (VD: 20x30 = 20cm × 30cm)';

-- ===== BẢNG 4: CHI TIẾT CÔNG THỨC (RECIPE ITEMS) =====
CREATE TABLE recipe_items (
  id SERIAL PRIMARY KEY,
  recipe_id INTEGER NOT NULL REFERENCES product_recipes(id) ON DELETE CASCADE,

  -- Loại thành phần
  item_type VARCHAR(50) NOT NULL, -- 'printing', 'service', 'material'

  -- ID tham chiếu (tùy theo item_type)
  printing_service_id INTEGER REFERENCES printing_services(id),
  processing_service_id INTEGER REFERENCES processing_services(id),
  material_id INTEGER REFERENCES laser_materials(id),

  -- Số lượng/hệ số nhân (VD: 2 cho 2 mặt)
  quantity NUMERIC(8,2) NOT NULL DEFAULT 1,

  -- Thứ tự hiển thị
  order_index INTEGER NOT NULL DEFAULT 0,

  -- Ghi chú
  notes TEXT,

  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_recipe_items_recipe ON recipe_items(recipe_id);
CREATE INDEX idx_recipe_items_type ON recipe_items(item_type);

COMMENT ON TABLE recipe_items IS 'Chi tiết công thức sản phẩm';
COMMENT ON COLUMN recipe_items.quantity IS 'Số lượng/hệ số nhân (VD: 2 cho 2 mặt)';

-- ===== TRIGGER CẬP NHẬT UPDATED_AT =====
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_printing_services_updated_at
  BEFORE UPDATE ON printing_services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_processing_services_updated_at
  BEFORE UPDATE ON processing_services
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_product_recipes_updated_at
  BEFORE UPDATE ON product_recipes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===== SEED DATA MẪU =====

-- In KTS
INSERT INTO printing_services (name, category, base_price_per_m2, retail_margin_pct) VALUES
('In decal trắng', 'Decal', 50000, 30),
('In decal trong', 'Decal', 55000, 30),
('In PP', 'PP', 45000, 30),
('In backlit', 'Backlit', 60000, 30),
('In canvas', 'Canvas', 80000, 30);

-- Dịch vụ
INSERT INTO processing_services (name, category, price_type, base_price_per_m2, retail_margin_pct) VALUES
('Cán màng', 'Lamination', 'per_m2', 15000, 30),
('Cắt CNC', 'Cutting', 'per_m2', 80000, 30),
('Cắt laser', 'Cutting', 'per_m2', 80000, 30),
('Bế', 'Cutting', 'per_m2', 50000, 30);

INSERT INTO processing_services (name, category, price_type, base_fixed_price, retail_margin_pct) VALUES
('Đóng khung nhôm', 'Framing', 'fixed', 200000, 30),
('Gia công góc', 'Finishing', 'fixed', 50000, 30);

SELECT 'Đã tạo hệ thống quản lý công thức sản phẩm' as result;
