const db = require('../config/db');

async function getAll() {
  const result = await db.query(
    `SELECT id, name, code, note, active, created_at
     FROM customers
     WHERE active = true
     ORDER BY name ASC`
  );
  return result.rows;
}

async function getById(id) {
  const result = await db.query(
    `SELECT id, name, code, note, active, created_at
     FROM customers
     WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO customers (name, code, note)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [data.name, data.code, data.note]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE customers
     SET name = $1, code = $2, note = $3
     WHERE id = $4
     RETURNING *`,
    [data.name, data.code, data.note, id]
  );
  return result.rows[0];
}

async function remove(id) {
  // Check if customer has orders
  const checkResult = await db.query(
    'SELECT id FROM orders WHERE customer_id = $1 AND deleted_at IS NULL LIMIT 1',
    [id]
  );

  if (checkResult.rows.length > 0) {
    const error = new Error('Không thể xóa khách hàng đang có đơn hàng');
    error.code = 'CUSTOMER_HAS_ORDERS';
    throw error;
  }

  await db.query('DELETE FROM customers WHERE id = $1', [id]);
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
