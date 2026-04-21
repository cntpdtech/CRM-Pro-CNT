const db = require('../config/db');

// Generate delivery code: GH-YYYYMMDD-XXX
async function generateDeliveryCode() {
  const today = new Date();
  const dateStr = today.toISOString().slice(0, 10).replace(/-/g, '');

  const result = await db.query(
    `SELECT delivery_code FROM delivery_records
     WHERE delivery_code LIKE $1
     ORDER BY delivery_code DESC LIMIT 1`,
    [`GH-${dateStr}-%`]
  );

  let sequence = 1;
  if (result.rows.length > 0) {
    const lastCode = result.rows[0].delivery_code;
    const lastSeq = parseInt(lastCode.split('-')[2]);
    sequence = lastSeq + 1;
  }

  return `GH-${dateStr}-${String(sequence).padStart(3, '0')}`;
}

// Create delivery record
async function create(data) {
  const deliveryCode = await generateDeliveryCode();

  const result = await db.query(
    `INSERT INTO delivery_records
     (delivery_code, order_item_id, delivery_qty, delivery_date, note, created_by)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [
      deliveryCode,
      data.order_item_id,
      data.delivery_qty,
      data.delivery_date,
      data.note || null,
      data.created_by || null
    ]
  );

  return result.rows[0];
}

// Get all delivery records
async function getAll() {
  const result = await db.query(
    `SELECT dr.*,
            oi.ordered_qty, oi.delivered_qty,
            lt.template_name,
            o.order_code
     FROM delivery_records dr
     JOIN order_items oi ON dr.order_item_id = oi.id
     JOIN orders o ON oi.order_id = o.id
     JOIN label_template_paper_configs ltpc ON oi.label_template_paper_config_id = ltpc.id
     JOIN label_templates lt ON ltpc.label_template_id = lt.id
     ORDER BY dr.created_at DESC`
  );

  return result.rows;
}

// Get by delivery code
async function getByCode(deliveryCode) {
  const result = await db.query(
    `SELECT dr.*,
            oi.ordered_qty, oi.delivered_qty,
            lt.template_name,
            o.id as order_id,
            o.order_code, o.customer_id,
            c.name as customer_name
     FROM delivery_records dr
     JOIN order_items oi ON dr.order_item_id = oi.id
     JOIN orders o ON oi.order_id = o.id
     JOIN customers c ON o.customer_id = c.id
     JOIN label_template_paper_configs ltpc ON oi.label_template_paper_config_id = ltpc.id
     JOIN label_templates lt ON ltpc.label_template_id = lt.id
     WHERE dr.delivery_code = $1
     ORDER BY dr.created_at ASC`,
    [deliveryCode]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const first = result.rows[0];
  return {
    delivery_code: first.delivery_code,
    delivery_date: first.delivery_date,
    note: first.note,
    created_by: first.created_by,
    order_id: first.order_id,
    order_code: first.order_code,
    customer_id: first.customer_id,
    customer_name: first.customer_name,
    items: result.rows.map(row => ({
      order_item_id: row.order_item_id,
      template_name: row.template_name,
      delivery_qty: row.delivery_qty,
      ordered_qty: row.ordered_qty,
      delivered_qty: row.delivered_qty
    }))
  };
}

// Get by order item
async function getByOrderItem(orderItemId) {
  const result = await db.query(
    `SELECT * FROM delivery_records
     WHERE order_item_id = $1
     ORDER BY created_at DESC`,
    [orderItemId]
  );

  return result.rows;
}

// Get by order (all items)
async function getByOrder(orderId) {
  const result = await db.query(
    `SELECT dr.*,
            oi.ordered_qty, oi.delivered_qty,
            lt.template_name
     FROM delivery_records dr
     JOIN order_items oi ON dr.order_item_id = oi.id
     JOIN label_template_paper_configs ltpc ON oi.label_template_paper_config_id = ltpc.id
     JOIN label_templates lt ON ltpc.label_template_id = lt.id
     WHERE oi.order_id = $1
     ORDER BY dr.created_at DESC`,
    [orderId]
  );

  return result.rows;
}

module.exports = {
  generateDeliveryCode,
  create,
  getAll,
  getByCode,
  getByOrderItem,
  getByOrder
};
