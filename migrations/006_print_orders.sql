-- Migration: Print Orders Management
-- Description: Quản lý lệnh in với workflow: Ra lệnh → Đang in → Xác nhận xong

CREATE TABLE IF NOT EXISTS print_orders (
  id SERIAL PRIMARY KEY,
  order_item_id INTEGER NOT NULL REFERENCES order_items(id) ON DELETE CASCADE,
  order_code VARCHAR(50),

  -- Thông tin lệnh in
  ordered_sheets INTEGER NOT NULL CHECK (ordered_sheets > 0),
  ordered_labels INTEGER NOT NULL CHECK (ordered_labels > 0),

  -- Thông tin xác nhận
  actual_sheets INTEGER CHECK (actual_sheets >= 0),
  actual_labels INTEGER CHECK (actual_labels >= 0),

  -- Trạng thái: pending (đang chờ), printing (đang in), completed (đã xong), cancelled (đã hủy)
  status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'printing', 'completed', 'cancelled')),

  -- Ghi chú
  note TEXT,

  -- Audit
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  started_at TIMESTAMP WITH TIME ZONE,
  completed_at TIMESTAMP WITH TIME ZONE,
  cancelled_at TIMESTAMP WITH TIME ZONE,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_print_orders_order_item ON print_orders(order_item_id);
CREATE INDEX idx_print_orders_status ON print_orders(status);
CREATE INDEX idx_print_orders_created_at ON print_orders(created_at DESC);

-- Comments
COMMENT ON TABLE print_orders IS 'Quản lý lệnh in - workflow: Ra lệnh → Đang in → Xác nhận xong';
COMMENT ON COLUMN print_orders.ordered_sheets IS 'Số tờ ra lệnh cho máy in';
COMMENT ON COLUMN print_orders.ordered_labels IS 'Số tem tương ứng (ordered_sheets * labels_per_sheet)';
COMMENT ON COLUMN print_orders.actual_sheets IS 'Số tờ thực tế in xong (sau khi xác nhận)';
COMMENT ON COLUMN print_orders.actual_labels IS 'Số tem thực tế in xong (sau khi xác nhận)';
COMMENT ON COLUMN print_orders.status IS 'pending: Chờ in | printing: Đang in | completed: Đã xong | cancelled: Đã hủy';
