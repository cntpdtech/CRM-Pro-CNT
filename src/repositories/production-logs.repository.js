const pool = require('../config/db');

class ProductionLogsRepository {
  async create(data) {
    const { order_item_id, action_type, input_mode, quantity, before_value, after_value, note, performed_by } = data;

    const result = await pool.query(
      `INSERT INTO production_logs
       (order_item_id, action_type, input_mode, quantity, before_value, after_value, note, performed_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [order_item_id, action_type, input_mode, quantity, before_value, after_value, note, performed_by]
    );

    return result.rows[0];
  }

  async findAll() {
    const result = await pool.query(
      `SELECT pl.*, u.name as performed_by_name
       FROM production_logs pl
       LEFT JOIN users u ON pl.performed_by = u.id
       ORDER BY pl.performed_at DESC`
    );

    return result.rows;
  }

  async findByOrderItem(orderItemId) {
    const result = await pool.query(
      `SELECT pl.*, u.name as performed_by_name
       FROM production_logs pl
       LEFT JOIN users u ON pl.performed_by = u.id
       WHERE pl.order_item_id = $1
       ORDER BY pl.performed_at DESC`,
      [orderItemId]
    );

    return result.rows;
  }

  async findByOrder(orderId) {
    const result = await pool.query(
      `SELECT pl.*, u.name as performed_by_name, oi.id as order_item_id
       FROM production_logs pl
       LEFT JOIN users u ON pl.performed_by = u.id
       JOIN order_items oi ON pl.order_item_id = oi.id
       WHERE oi.order_id = $1
       ORDER BY pl.performed_at DESC`,
      [orderId]
    );

    return result.rows;
  }
}

module.exports = new ProductionLogsRepository();
