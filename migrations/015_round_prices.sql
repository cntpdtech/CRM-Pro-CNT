-- Làm tròn giá lên nghìn gần nhất
-- VD: 206.982 -> 207.000

-- Xóa các cột generated cũ
ALTER TABLE laser_materials DROP COLUMN IF EXISTS dealer_price_per_m2;
ALTER TABLE laser_materials DROP COLUMN IF EXISTS retail_price_per_m2;

-- Thêm lại với làm tròn
ALTER TABLE laser_materials
ADD COLUMN dealer_price_per_m2 NUMERIC(10,2)
GENERATED ALWAYS AS (
  CEIL(((purchase_price * 1.05 / (sheet_width_cm * sheet_height_cm / 10000)) + cutting_price_per_m2) / 1000) * 1000
) STORED;

ALTER TABLE laser_materials
ADD COLUMN retail_price_per_m2 NUMERIC(10,2)
GENERATED ALWAYS AS (
  CEIL((((purchase_price * 1.05 / (sheet_width_cm * sheet_height_cm / 10000)) + cutting_price_per_m2) * (1 + retail_margin_pct / 100)) / 1000) * 1000
) STORED;

-- Comment
COMMENT ON COLUMN laser_materials.dealer_price_per_m2 IS 'Giá đại lý/m² (làm tròn lên nghìn)';
COMMENT ON COLUMN laser_materials.retail_price_per_m2 IS 'Giá khách lẻ/m² (làm tròn lên nghìn)';

SELECT 'Đã làm tròn giá lên nghìn gần nhất' as result;
