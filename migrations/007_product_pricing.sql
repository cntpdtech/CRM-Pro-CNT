-- Migration 007: Product Pricing System
-- Bảng giá theo bậc thang cho sản phẩm

-- Bảng giá theo bậc số lượng
CREATE TABLE IF NOT EXISTS product_price_tiers (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES pricing_products(id) ON DELETE CASCADE,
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

CREATE INDEX idx_product_price_tiers_product ON product_price_tiers(product_id);
CREATE INDEX idx_product_price_tiers_quantity ON product_price_tiers(product_id, min_quantity, max_quantity);

-- Thêm cột giá vào order_items
ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS unit_price DECIMAL(15,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS total_price DECIMAL(15,2) DEFAULT 0;

-- Comment
COMMENT ON TABLE product_price_tiers IS 'Bảng giá theo bậc thang cho sản phẩm';
COMMENT ON COLUMN product_price_tiers.min_quantity IS 'Số lượng tối thiểu của bậc giá';
COMMENT ON COLUMN product_price_tiers.max_quantity IS 'Số lượng tối đa của bậc giá (NULL = không giới hạn)';
COMMENT ON COLUMN product_price_tiers.unit_price IS 'Đơn giá (VNĐ/tem)';
COMMENT ON COLUMN product_price_tiers.total_price IS 'Tổng giá cho bậc này';
COMMENT ON COLUMN order_items.unit_price IS 'Đơn giá áp dụng cho order item này';
COMMENT ON COLUMN order_items.total_price IS 'Thành tiền = ordered_qty × unit_price';
