const db = require('../config/db');

async function create(data) {
  const result = await db.query(
    `INSERT INTO print_orders
     (order_item_id, order_code, ordered_sheets, ordered_labels, note, created_by, status)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.order_item_id,
      data.order_code || null,
      data.ordered_sheets,
      data.ordered_labels,
      data.note || null,
      data.created_by || null,
      data.status || 'pending'
    ]
  );
  return result.rows[0];
}

async function getById(id) {
  const result = await db.query(
    `SELECT po.*,
            oi.ordered_qty, oi.printed_qty,
            lt.template_name,
            cfg.labels_per_sheet,
            o.order_code as order_full_code
     FROM print_orders po
     JOIN order_items oi ON po.order_item_id = oi.id
     JOIN label_template_paper_configs cfg ON oi.label_template_paper_config_id = cfg.id
     JOIN label_templates lt ON cfg.label_template_id = lt.id
     JOIN orders o ON oi.order_id = o.id
     WHERE po.id = $1`,
    [id]
  );
  return result.rows[0];
}

async function getByOrderItem(orderItemId) {
  const result = await db.query(
    `SELECT po.*,
            u.username as created_by_name
     FROM print_orders po
     LEFT JOIN users u ON po.created_by = u.id
     WHERE po.order_item_id = $1
     ORDER BY po.created_at DESC`,
    [orderItemId]
  );
  return result.rows;
}

async function getPending() {
  const result = await db.query(
    `SELECT po.*,
            oi.ordered_qty, oi.printed_qty,
            lt.template_name,
            cfg.labels_per_sheet,
            o.order_code,
            o.id as order_id,
            u.username as created_by_name
     FROM print_orders po
     JOIN order_items oi ON po.order_item_id = oi.id
     JOIN label_template_paper_configs cfg ON oi.label_template_paper_config_id = cfg.id
     JOIN label_templates lt ON cfg.label_template_id = lt.id
     JOIN orders o ON oi.order_id = o.id
     LEFT JOIN users u ON po.created_by = u.id
     WHERE po.status IN ('pending', 'printing')
     ORDER BY po.created_at ASC`
  );
  return result.rows;
}

async function updateStatus(id, status, data = {}) {
  const updates = ['status = $2', 'updated_at = NOW()'];
  const values = [id, status];
  let paramIndex = 3;

  if (status === 'printing' && !data.started_at) {
    updates.push(`started_at = NOW()`);
  } else if (data.started_at) {
    updates.push(`started_at = $${paramIndex}`);
    values.push(data.started_at);
    paramIndex++;
  }

  if (status === 'completed') {
    updates.push(`completed_at = NOW()`);
    if (data.actual_sheets !== undefined) {
      updates.push(`actual_sheets = $${paramIndex}`);
      values.push(data.actual_sheets);
      paramIndex++;
    }
    if (data.actual_labels !== undefined) {
      updates.push(`actual_labels = $${paramIndex}`);
      values.push(data.actual_labels);
      paramIndex++;
    }
  }

  if (status === 'cancelled') {
    updates.push(`cancelled_at = NOW()`);
  }

  if (data.note !== undefined) {
    updates.push(`note = $${paramIndex}`);
    values.push(data.note);
    paramIndex++;
  }

  const result = await db.query(
    `UPDATE print_orders SET ${updates.join(', ')} WHERE id = $1 RETURNING *`,
    values
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE print_orders
     SET ordered_sheets = $2, ordered_labels = $3, note = $4, updated_at = NOW()
     WHERE id = $1 AND status = 'pending'
     RETURNING *`,
    [id, data.ordered_sheets, data.ordered_labels, data.note || null]
  );
  return result.rows[0];
}

async function remove(id) {
  await db.query(
    'DELETE FROM print_orders WHERE id = $1 AND status = $\'pending\'',
    [id]
  );
}

module.exports = {
  create,
  getById,
  getByOrderItem,
  getPending,
  updateStatus,
  update,
  remove
};
