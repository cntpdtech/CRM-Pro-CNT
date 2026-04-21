const db = require('../config/db');

async function getByOrderId(orderId) {
  const result = await db.query(
    `SELECT oi.id, oi.order_id, oi.label_template_paper_config_id,
            oi.ordered_qty, oi.printed_qty, oi.cut_qty, oi.delivered_qty,
            oi.requires_cut, oi.status, oi.note, oi.unit_price, oi.total_price,
            oi.created_at, oi.updated_at,
            lt.id as label_template_id,
            lt.template_name, lt.product_name, lt.size_label, lt.material_type,
            m.name as material_name,
            ps.name as paper_size_name, ps.width_mm, ps.height_mm,
            cfg.labels_per_sheet,
            CEIL(oi.ordered_qty::numeric / cfg.labels_per_sheet) as sheets_needed
     FROM order_items oi
     JOIN label_template_paper_configs cfg ON oi.label_template_paper_config_id = cfg.id
     JOIN label_templates lt ON cfg.label_template_id = lt.id
     LEFT JOIN materials m ON lt.material_id = m.id
     JOIN paper_sizes ps ON cfg.paper_size_id = ps.id
     WHERE oi.order_id = $1
     ORDER BY oi.created_at ASC`,
    [orderId]
  );
  return result.rows;
}

async function getById(id) {
  const result = await db.query(
    `SELECT oi.id, oi.order_id, oi.label_template_paper_config_id,
            oi.ordered_qty, oi.printed_qty, oi.cut_qty, oi.delivered_qty,
            oi.requires_cut, oi.status, oi.note, oi.unit_price, oi.total_price,
            oi.created_at, oi.updated_at,
            lt.id as label_template_id,
            lt.template_name, lt.product_name, lt.size_label, lt.material_type,
            m.name as material_name,
            ps.name as paper_size_name, ps.width_mm, ps.height_mm,
            cfg.labels_per_sheet,
            CEIL(oi.ordered_qty::numeric / cfg.labels_per_sheet) as sheets_needed
     FROM order_items oi
     JOIN label_template_paper_configs cfg ON oi.label_template_paper_config_id = cfg.id
     JOIN label_templates lt ON cfg.label_template_id = lt.id
     LEFT JOIN materials m ON lt.material_id = m.id
     JOIN paper_sizes ps ON cfg.paper_size_id = ps.id
     WHERE oi.id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  // Validate config exists
  const configCheck = await db.query(
    'SELECT id FROM label_template_paper_configs WHERE id = $1',
    [data.label_template_paper_config_id]
  );

  if (configCheck.rows.length === 0) {
    throw new Error('Invalid label_template_paper_config_id');
  }

  const result = await db.query(
    `INSERT INTO order_items
     (order_id, label_template_paper_config_id, ordered_qty, note, requires_cut, unit_price, total_price)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.order_id,
      data.label_template_paper_config_id,
      data.ordered_qty,
      data.note,
      data.requires_cut !== false,
      data.unit_price || 0,
      data.total_price || 0
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE order_items
     SET ordered_qty = $1, note = $2, requires_cut = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [data.ordered_qty, data.note, data.requires_cut, id]
  );
  return result.rows[0];
}

async function remove(id) {
  // Chỉ xóa nếu chưa có production log
  const logCheck = await db.query(
    'SELECT id FROM production_logs WHERE order_item_id = $1 LIMIT 1',
    [id]
  );

  if (logCheck.rows.length > 0) {
    throw new Error('Cannot delete item with production logs');
  }

  await db.query('DELETE FROM order_items WHERE id = $1', [id]);
}

module.exports = {
  getByOrderId,
  getById,
  create,
  update,
  remove
};
