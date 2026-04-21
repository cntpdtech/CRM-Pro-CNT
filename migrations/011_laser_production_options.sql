-- Migration: 011_laser_production_options.sql
-- Description: Thêm bảng tùy chọn sản xuất và lịch sử tính giá cho module laser/CNC

-- 1. Thêm field fixed_small_price vào bảng laser_materials
ALTER TABLE laser_materials ADD COLUMN IF NOT EXISTS fixed_small_price DECIMAL(10,2) DEFAULT 0;

COMMENT ON COLUMN laser_materials.fixed_small_price IS 'Giá cố định cho sản phẩm nhỏ (<0.5m²)';

-- 2. Tạo bảng laser_production_options (tùy chọn sản xuất)
CREATE TABLE IF NOT EXISTS laser_production_options (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL,
  multiplier DECIMAL(5,2) DEFAULT 1.0,
  fixed_price DECIMAL(10,2) DEFAULT 0,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE laser_production_options IS 'Tùy chọn sản xuất laser/CNC';
COMMENT ON COLUMN laser_production_options.name IS 'Tên tùy chọn (ví dụ: "1 mặt", "2 mặt", "Cán màng", "Cắt laser")';
COMMENT ON COLUMN laser_production_options.type IS 'Loại tùy chọn: sides, lamination, cutting, surface';
COMMENT ON COLUMN laser_production_options.multiplier IS 'Hệ số nhân giá (ví dụ: 2.0 cho 2 mặt)';
COMMENT ON COLUMN laser_production_options.fixed_price IS 'Giá cố định (nếu có)';
COMMENT ON COLUMN laser_production_options.description IS 'Mô tả chi tiết';

-- 3. Tạo bảng laser_price_calculations (lưu lịch sử tính giá)
CREATE TABLE IF NOT EXISTS laser_price_calculations (
  id SERIAL PRIMARY KEY,
  material_id INTEGER REFERENCES laser_materials(id),
  width_cm DECIMAL(8,2),
  height_cm DECIMAL(8,2),
  area_m2 DECIMAL(8,4),
  options JSONB,
  calculated_price DECIMAL(10,2),
  customer_price DECIMAL(10,2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE laser_price_calculations IS 'Lịch sử tính giá laser/CNC';
COMMENT ON COLUMN laser_price_calculations.width_cm IS 'Chiều rộng (cm)';
COMMENT ON COLUMN laser_price_calculations.height_cm IS 'Chiều cao (cm)';
COMMENT ON COLUMN laser_price_calculations.area_m2 IS 'Diện tích (m²)';
COMMENT ON COLUMN laser_price_calculations.options IS 'Tùy chọn sản xuất dạng JSON: {sides: 1, lamination: true, cutting: "laser"}';
COMMENT ON COLUMN laser_price_calculations.calculated_price IS 'Giá tính toán (chi phí)';
COMMENT ON COLUMN laser_price_calculations.customer_price IS 'Giá bán cho khách';

-- 4. Tạo trigger để tự động cập nhật updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_laser_production_options_updated_at
  BEFORE UPDATE ON laser_production_options
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. Seed data cho production options
INSERT INTO laser_production_options (name, type, multiplier, fixed_price, description) VALUES
  ('1 mặt', 'sides', 1.0, 0, 'Cắt/khắc 1 mặt'),
  ('2 mặt', 'sides', 2.0, 0, 'Cắt/khắc 2 mặt'),
  ('Cán màng', 'lamination', 1.0, 50000, 'Cán màng bảo vệ bề mặt'),
  ('Không cán màng', 'lamination', 1.0, 0, 'Không cán màng'),
  ('Cắt laser', 'cutting', 1.0, 0, 'Cắt bằng laser'),
  ('Cắt CNC', 'cutting', 1.0, 0, 'Cắt bằng CNC'),
  ('Không cắt', 'cutting', 0.0, 0, 'Chỉ cắt vật liệu, không cắt sản phẩm'),
  ('Xử lý bề mặt', 'surface', 1.0, 100000, 'Xử lý bề mặt (mài, đánh bóng)'),
  ('Không xử lý', 'surface', 1.0, 0, 'Không xử lý bề mặt');

-- 6. Tạo index để tối ưu truy vấn
CREATE INDEX IF NOT EXISTS idx_laser_price_calculations_material_id ON laser_price_calculations(material_id);
CREATE INDEX IF NOT EXISTS idx_laser_price_calculations_created_at ON laser_price_calculations(created_at);
CREATE INDEX IF NOT EXISTS idx_laser_production_options_type ON laser_production_options(type);