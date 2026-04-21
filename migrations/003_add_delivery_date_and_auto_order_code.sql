-- Migration: Add delivery_date to orders and prepare for auto order_code
-- Date: 2026-04-06

-- Add delivery_date column to orders table
ALTER TABLE orders
ADD COLUMN IF NOT EXISTS delivery_date DATE;

-- Update order_code to allow NULL temporarily (will be auto-generated)
ALTER TABLE orders
ALTER COLUMN order_code DROP NOT NULL;

-- Add index on order_code for faster lookups when generating new codes
CREATE INDEX IF NOT EXISTS idx_orders_order_code ON orders(order_code);

-- Add index on created_at for date-based queries
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON orders(created_at);

-- Add comment
COMMENT ON COLUMN orders.delivery_date IS 'Expected delivery date for the order';
