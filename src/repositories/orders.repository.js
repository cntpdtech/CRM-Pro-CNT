const db = require('../config/db');

async function getAll(filters = {}) {
  let query = `
    SELECT o.id, o.order_code, o.customer_id, o.order_date, o.delivery_date, o.status, o.note,
           o.created_by, o.created_at, o.updated_at,
           c.name as customer_name, c.code as customer_code,
           COUNT(oi.id) as items_count
    FROM orders o
    JOIN customers c ON o.customer_id = c.id
    LEFT JOIN order_items oi ON o.id = oi.order_id
    WHERE o.deleted_at IS NULL
  `;

  const params = [];
  let paramIndex = 1;

  if (filters.status) {
    query += ` AND o.status = $${paramIndex}`;
    params.push(filters.status);
    paramIndex++;
  }

  if (filters.customer_id) {
    query += ` AND o.customer_id = $${paramIndex}`;
    params.push(filters.customer_id);
    paramIndex++;
  }

  query += ` GROUP BY o.id, c.name, c.code ORDER BY o.created_at DESC`;

  const result = await db.query(query, params);
  return result.rows;
}

async function getById(id) {
  const result = await db.query(
    `SELECT o.id, o.order_code, o.customer_id, o.order_date, o.delivery_date, o.status, o.note,
            o.created_by, o.created_at, o.updated_at,
            c.name as customer_name, c.code as customer_code
     FROM orders o
     JOIN customers c ON o.customer_id = c.id
     WHERE o.id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO orders (order_code, customer_id, order_date, delivery_date, status, note, created_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.order_code,
      data.customer_id,
      data.order_date || new Date(),
      data.delivery_date,
      data.status || 'draft',
      data.note,
      data.created_by
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE orders
     SET order_date = COALESCE($1, order_date),
         delivery_date = COALESCE($2, delivery_date),
         status = COALESCE($3, status),
         note = COALESCE($4, note),
         updated_at = NOW()
     WHERE id = $5
     RETURNING *`,
    [
      data.order_date ?? null,
      data.delivery_date ?? null,
      data.status ?? null,
      data.note ?? null,
      id
    ]
  );
  return result.rows[0];
}

async function remove(id, reason) {
  if (!reason || reason.trim().length === 0) {
    throw new Error('Delete reason is required');
  }

  // Chỉ xóa nếu status = draft
  const order = await getById(id);
  if (!order) {
    throw new Error('Order not found');
  }

  if (order.status !== 'draft') {
    throw new Error('Can only delete draft orders');
  }

  // Soft delete: mark as deleted with reason
  await db.query(
    'UPDATE orders SET deleted_at = NOW(), delete_reason = $1 WHERE id = $2',
    [reason.trim(), id]
  );

  return true;
}

async function generateOrderCode() {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, ''); // YYYYMMDD

  // Tìm mã đơn hàng cuối cùng trong ngày
  const result = await db.query(
    `SELECT order_code FROM orders
     WHERE order_code LIKE $1
     ORDER BY order_code DESC
     LIMIT 1`,
    [`DH-${dateStr}-%`]
  );

  let sequence = 1;
  if (result.rows.length > 0) {
    const lastCode = result.rows[0].order_code;
    const lastSeq = parseInt(lastCode.split('-')[2]);
    sequence = lastSeq + 1;
  }

  return `DH-${dateStr}-${String(sequence).padStart(3, '0')}`;
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove,
  generateOrderCode
};
