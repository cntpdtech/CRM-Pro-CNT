-- Backfill unit_price and total_price for existing order items
-- Based on label_template_price_tiers

UPDATE order_items oi
SET
  unit_price = COALESCE(
    (SELECT pt.unit_price
     FROM label_template_price_tiers pt
     WHERE pt.label_template_id = cfg.label_template_id
       AND pt.min_quantity <= oi.ordered_qty
       AND (pt.max_quantity IS NULL OR pt.max_quantity >= oi.ordered_qty)
     ORDER BY pt.min_quantity DESC
     LIMIT 1), 0),
  total_price = COALESCE(
    (SELECT pt.total_price
     FROM label_template_price_tiers pt
     WHERE pt.label_template_id = cfg.label_template_id
       AND pt.min_quantity <= oi.ordered_qty
       AND (pt.max_quantity IS NULL OR pt.max_quantity >= oi.ordered_qty)
     ORDER BY pt.min_quantity DESC
     LIMIT 1), 0),
  updated_at = NOW()
FROM label_template_paper_configs cfg
WHERE oi.label_template_paper_config_id = cfg.id
  AND (oi.unit_price IS NULL OR oi.unit_price = 0)
  AND (oi.total_price IS NULL OR oi.total_price = 0);
