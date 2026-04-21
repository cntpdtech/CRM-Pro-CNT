-- ===========================
-- CNT Label System - Database Schema
-- ===========================

-- 1. USERS
CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  username      VARCHAR(50)   NOT NULL UNIQUE,
  password_hash TEXT          NOT NULL,
  role          VARCHAR(20)   NOT NULL DEFAULT 'staff',
  active        BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 2. CUSTOMERS
CREATE TABLE IF NOT EXISTS customers (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(200)  NOT NULL,
  code        VARCHAR(50),
  note        TEXT,
  active      BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 3. LABEL TEMPLATES
CREATE TABLE IF NOT EXISTS label_templates (
  id                  SERIAL PRIMARY KEY,
  template_name       VARCHAR(200)  NOT NULL,
  product_name        VARCHAR(200),
  kiotviet_item_code  VARCHAR(100),
  size_label          VARCHAR(50),
  width_mm            DECIMAL(8,2),
  height_mm           DECIMAL(8,2),
  material_type       VARCHAR(100),
  note                TEXT,
  active              BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 4. PAPER SIZES
CREATE TABLE IF NOT EXISTS paper_sizes (
  id          SERIAL PRIMARY KEY,
  name        VARCHAR(100)  NOT NULL,
  width_mm    DECIMAL(8,2)  NOT NULL,
  height_mm   DECIMAL(8,2)  NOT NULL,
  unit        VARCHAR(10)   NOT NULL DEFAULT 'mm',
  is_common   BOOLEAN       NOT NULL DEFAULT FALSE,
  note        TEXT,
  active      BOOLEAN       NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 5. LABEL TEMPLATE PAPER CONFIGS
CREATE TABLE IF NOT EXISTS label_template_paper_configs (
  id                  SERIAL PRIMARY KEY,
  label_template_id   INT           NOT NULL REFERENCES label_templates(id),
  paper_size_id       INT           NOT NULL REFERENCES paper_sizes(id),
  labels_per_sheet    INT           NOT NULL CHECK (labels_per_sheet > 0),
  is_active_version   BOOLEAN       NOT NULL DEFAULT TRUE,
  note                TEXT,
  created_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  UNIQUE (label_template_id, paper_size_id)
);

-- 6. LABEL FILES
CREATE TABLE IF NOT EXISTS label_files (
  id                              SERIAL PRIMARY KEY,
  label_template_id               INT          NOT NULL REFERENCES label_templates(id),
  label_template_paper_config_id  INT          REFERENCES label_template_paper_configs(id),
  file_type     VARCHAR(30)   NOT NULL,
  original_name VARCHAR(255)  NOT NULL,
  file_path     TEXT          NOT NULL,
  mime_type     VARCHAR(100),
  file_size_bytes BIGINT,
  version_label VARCHAR(50),
  is_current    BOOLEAN       NOT NULL DEFAULT TRUE,
  note          TEXT,
  uploaded_by   INT           REFERENCES users(id),
  uploaded_at   TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_file_has_template CHECK (label_template_id IS NOT NULL)
);

-- 7. ORDERS
CREATE TABLE IF NOT EXISTS orders (
  id          SERIAL PRIMARY KEY,
  order_code  VARCHAR(50)   NOT NULL UNIQUE,
  customer_id INT           NOT NULL REFERENCES customers(id),
  order_date  DATE          NOT NULL DEFAULT CURRENT_DATE,
  status      VARCHAR(30)   NOT NULL DEFAULT 'draft',
  note        TEXT,
  created_by  INT           REFERENCES users(id),
  created_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 8. ORDER ITEMS
CREATE TABLE IF NOT EXISTS order_items (
  id                              SERIAL PRIMARY KEY,
  order_id                        INT   NOT NULL REFERENCES orders(id),
  label_template_paper_config_id  INT   NOT NULL REFERENCES label_template_paper_configs(id),
  ordered_qty   INT           NOT NULL DEFAULT 0 CHECK (ordered_qty >= 0),
  printed_qty   INT           NOT NULL DEFAULT 0 CHECK (printed_qty >= 0),
  cut_qty       INT           NOT NULL DEFAULT 0 CHECK (cut_qty >= 0),
  delivered_qty INT           NOT NULL DEFAULT 0 CHECK (delivered_qty >= 0),
  status        VARCHAR(30)   NOT NULL DEFAULT 'pending',
  note          TEXT,
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 9. PRODUCTION LOGS
CREATE TABLE IF NOT EXISTS production_logs (
  id            SERIAL PRIMARY KEY,
  order_item_id INT           NOT NULL REFERENCES order_items(id),
  action_type   VARCHAR(30)   NOT NULL,
  input_mode    VARCHAR(20)   NOT NULL DEFAULT 'increment',
  quantity      INT           NOT NULL,
  before_value  INT           NOT NULL,
  after_value   INT           NOT NULL,
  note          TEXT,
  performed_by  INT           REFERENCES users(id),
  performed_at  TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- 10. DELIVERY RECORDS
CREATE TABLE IF NOT EXISTS delivery_records (
  id            SERIAL PRIMARY KEY,
  order_item_id INT           NOT NULL REFERENCES order_items(id),
  delivery_qty  INT           NOT NULL CHECK (delivery_qty > 0),
  delivery_date DATE          NOT NULL DEFAULT CURRENT_DATE,
  note          TEXT,
  created_by    INT           REFERENCES users(id),
  created_at    TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- INDEXES
CREATE INDEX IF NOT EXISTS idx_order_items_order_id        ON order_items(order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_config_id       ON order_items(label_template_paper_config_id);
CREATE INDEX IF NOT EXISTS idx_production_logs_item_id     ON production_logs(order_item_id);
CREATE INDEX IF NOT EXISTS idx_delivery_records_item_id    ON delivery_records(order_item_id);
CREATE INDEX IF NOT EXISTS idx_label_files_template_id     ON label_files(label_template_id);
CREATE INDEX IF NOT EXISTS idx_label_files_config_id       ON label_files(label_template_paper_config_id);
