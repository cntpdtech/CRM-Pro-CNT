-- Sửa lại logic giá đại lý và khách lẻ
-- Giá đại lý = price_per_m2 + cutting_price_per_m2 (không có % lợi nhuận)
-- Giá khách lẻ = Giá đại lý * (1 + retail_margin_pct/100)

-- Xóa cột cũ
ALTER TABLE laser_materials DROP COLUMN IF EXISTS retail_price_per_m2;
ALTER TABLE laser_materials DROP COLUMN IF EXISTS retail_margin_pct;

-- Xóa cột selling_price_per_m2 (không dùng nữa)
ALTER TABLE laser_materials DROP COLUMN IF EXISTS selling_price_per_m2;

-- Xóa cột profit_margin_pct (không dùng nữa)
ALTER TABLE laser_materials DROP COLUMN IF EXISTS profit_margin_pct;

-- Thêm cột dealer_price_per_m2 (giá đại lý)
ALTER TABLE laser_materials
ADD COLUMN dealer_price_per_m2 NUMERIC(10,2)
GENERATED ALWAYS AS (
  (purchase_price * 1.05 / (sheet_width_cm * sheet_height_cm / 10000)) + cutting_price_per_m2
) STORED;

-- Thêm cột retail_margin_pct (% lên giá khách lẻ)
ALTER TABLE laser_materials
ADD COLUMN retail_margin_pct NUMERIC(5,2) NOT NULL DEFAULT 30;

-- Thêm cột retail_price_per_m2 (giá khách lẻ)
ALTER TABLE laser_materials
ADD COLUMN retail_price_per_m2 NUMERIC(10,2)
GENERATED ALWAYS AS (
  ((purchase_price * 1.05 / (sheet_width_cm * sheet_height_cm / 10000)) + cutting_price_per_m2) * (1 + retail_margin_pct / 100)
) STORED;

-- Comment
COMMENT ON COLUMN laser_materials.dealer_price_per_m2 IS 'Giá đại lý/m² = price_per_m2 + cutting_price_per_m2';
COMMENT ON COLUMN laser_materials.retail_margin_pct IS '% lên giá khách lẻ (30% mặc định)';
COMMENT ON COLUMN laser_materials.retail_price_per_m2 IS 'Giá khách lẻ/m² = dealer_price * (1 + retail_margin_pct/100)';

SELECT 'Đã sửa lại logic giá đại lý và khách lẻ' as result;
