-- Add requires_cut flag for optional cutting workflow
ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS requires_cut BOOLEAN NOT NULL DEFAULT TRUE;

COMMENT ON COLUMN order_items.requires_cut IS 'Whether this item requires cutting step before delivery';
