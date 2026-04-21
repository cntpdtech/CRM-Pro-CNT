-- Thêm cột giá khách lẻ cho laser_materials
-- Giá đại lý (selling_price_per_m2): lãi 65%
-- Giá khách lẻ (retail_price_per_m2): lãi 100% (có thể điều chỉnh)

-- Thêm cột retail_margin_pct (% lợi nhuận khách lẻ)
ALTER TABLE laser_materials
ADD COLUMN retail_margin_pct NUMERIC(5,2) NOT NULL DEFAULT 100;

-- Thêm cột retail_price_per_m2 (giá khách lẻ/m²)
-- Phải tính lại từ đầu vì không được tham chiếu generated column khác
ALTER TABLE laser_materials
ADD COLUMN retail_price_per_m2 NUMERIC(10,2)
GENERATED ALWAYS AS (
  ((purchase_price * 1.05 / (sheet_width_cm * sheet_height_cm / 10000)) + cutting_price_per_m2) * (1 + retail_margin_pct / 100)
) STORED;

-- Comment để giải thích
COMMENT ON COLUMN laser_materials.selling_price_per_m2 IS 'Giá đại lý/m² (lãi 65% mặc định)';
COMMENT ON COLUMN laser_materials.retail_margin_pct IS '% lợi nhuận khách lẻ (100% mặc định)';
COMMENT ON COLUMN laser_materials.retail_price_per_m2 IS 'Giá khách lẻ/m² (lãi 100% mặc định)';

-- Cập nhật retail_margin_pct cho các vật liệu hiện có (100% = gấp đôi cost)
UPDATE laser_materials SET retail_margin_pct = 100;

SELECT 'Đã thêm cột retail_price_per_m2 (giá khách lẻ)' as result;
