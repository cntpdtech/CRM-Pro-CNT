-- Import dữ liệu vật liệu thực tế từ bảng giá CNT
-- Kích thước tấm chuẩn: 122cm × 244cm = 2.88 m²

-- Xóa dữ liệu mẫu cũ
DELETE FROM laser_materials;

-- ALU (Nhôm)
INSERT INTO laser_materials (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, profit_margin_pct) VALUES
('ALU BÁNH MÌ', 'Alu', 122, 244, 180000, 80000, 65),
('ALU ALCOREST 0.06', 'Alu', 122, 244, 310000, 80000, 65),
('ALU', 'Alu', 122, 244, 360000, 80000, 65),
('ALU GƯƠNG SK', 'Alu', 122, 244, 690000, 80000, 65),
('ALU GƯƠNG', 'Alu', 122, 244, 610000, 80000, 65),
('ALU 0,10', 'Alu', 122, 244, 425000, 80000, 65);

-- MICA
INSERT INTO laser_materials (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, profit_margin_pct) VALUES
('MICA TRONG 5MM', 'Mica', 122, 244, 1495000, 80000, 65),
('MICA TRONG 3MM', 'Mica', 122, 244, 837000, 80000, 65),
('MICA TRONG 2MM', 'Mica', 122, 244, 615000, 80000, 65),
('MICA THỦY 1MM', 'Mica', 120, 180, 300000, 80000, 65),
('MICA TRONG TQ 2MM', 'Mica', 122, 244, 395000, 80000, 65),
('MICA MÀU 2MM', 'Mica', 122, 244, 710000, 80000, 65),
('MICA MÀU 3MM', 'Mica', 122, 244, 1015000, 80000, 65);

-- FOMEX
INSERT INTO laser_materials (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, profit_margin_pct) VALUES
('FOMEX 2MM', 'Fomex', 122, 244, 85000, 80000, 65),
('FOMEX 3MM', 'Fomex', 122, 244, 135000, 80000, 65),
('FOMEX 5MM', 'Fomex', 122, 244, 195000, 80000, 65),
('FOMEX 8MM', 'Fomex', 122, 244, 280000, 60000, 65),
('FOMEX 10MM', 'Fomex', 122, 244, 390000, 80000, 65),
('FOMEX 17MM', 'Fomex', 122, 244, 650000, 80000, 65);

-- GỖ (Wood)
INSERT INTO laser_materials (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, profit_margin_pct) VALUES
('GỖ MDF CỐT THƯỜNG 8mm', 'Gỗ', 122, 244, 270000, 160000, 65),
('GỖ MDF CỐT THƯỜNG', 'Gỗ', 122, 244, 420000, 80000, 65),
('GỖ MDF CHỐNG ẨM', 'Gỗ', 122, 244, 460000, 80000, 65),
('VÁN SỒI 18MM', 'Gỗ', 122, 244, 830000, 80000, 65),
('VÁN CAO SU 18MM', 'Gỗ', 122, 244, 800000, 80000, 65),
('VÁN CAO SU 8MM', 'Gỗ', 122, 244, 440000, 80000, 65),
('VÁN TRÀM 8MM', 'Gỗ', 100, 200, 280000, 80000, 65),
('VÁN 8MM LƯNG', 'Gỗ', 122, 244, 300000, 80000, 65);

-- PVC (Nhựa)
INSERT INTO laser_materials (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, profit_margin_pct) VALUES
('PVC 5MM', 'PVC', 122, 244, 295000, 80000, 65),
('PVC 8MM', 'PVC', 122, 244, 395000, 80000, 65),
('PVC 10MM', 'PVC', 122, 244, 580000, 80000, 65),
('PVC 20MM', 'PVC', 122, 244, 865000, 80000, 65);

-- CÁN (Laminated)
INSERT INTO laser_materials (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, profit_margin_pct) VALUES
('CÁN FOMEX 3MM', 'Cán Fomex', 122, 244, 135000, 30000, 65),
('CÁN FOMEX 5MM', 'Cán Fomex', 122, 244, 195000, 30000, 65),
('CÁN FOMEX 10MM', 'Cán Fomex', 122, 244, 390000, 30000, 65),
('CÁN ALU BÁNH MÌ', 'Cán Alu', 122, 244, 180000, 30000, 65),
('CÁN ALU ACORES/SK', 'Cán Alu', 122, 244, 360000, 30000, 65);

-- Cập nhật fixed_small_price cho các sản phẩm nhỏ (nếu cần)
-- Giá cố định cho sản phẩm < 0.5m² sẽ được tính sau

SELECT 'Đã import ' || COUNT(*) || ' vật liệu' as result FROM laser_materials;