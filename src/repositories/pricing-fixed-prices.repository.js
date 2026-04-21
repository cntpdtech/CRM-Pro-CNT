const db = require('../config/db');

async function findAll(filters = {}) {
  let query = `
    SELECT fp.*,
           p.name as product_name,
           m.name as material_name
    FROM pricing_fixed_prices fp
    INNER JOIN pricing_products p ON p.id = fp.product_id
    INNER JOIN pricing_materials m ON m.id = fp.material_id
    WHERE 1=1
  `;
  const params = [];
  let paramCount = 0;

  if (filters.product_id) {
    paramCount++;
    query += ` AND fp.product_id = $${paramCount}`;
    params.push(filters.product_id);
  }

  if (filters.material_id) {
    paramCount++;
    query += ` AND fp.material_id = $${paramCount}`;
    params.push(filters.material_id);
  }

  query += ` ORDER BY fp.created_at DESC`;

  const result = await db.query(query, params);
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT fp.*,
            p.name as product_name,
            m.name as material_name
     FROM pricing_fixed_prices fp
     INNER JOIN pricing_products p ON p.id = fp.product_id
     INNER JOIN pricing_materials m ON m.id = fp.material_id
     WHERE fp.id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findBySpec(productId, materialId, widthCm, heightCm, quantity) {
  const result = await db.query(
    `SELECT fp.*,
            p.name as product_name,
            m.name as material_name
     FROM pricing_fixed_prices fp
     INNER JOIN pricing_products p ON p.id = fp.product_id
     INNER JOIN pricing_materials m ON m.id = fp.material_id
     WHERE fp.product_id = $1
       AND fp.material_id = $2
       AND fp.width_cm = $3
       AND fp.height_cm = $4
       AND fp.quantity = $5
     ORDER BY fp.created_at DESC
     LIMIT 1`,
    [productId, materialId, widthCm, heightCm, quantity]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO pricing_fixed_prices (
      product_id, material_id, width_cm, height_cm,
      quantity, final_price, note, created_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
    RETURNING *`,
    [
      data.product_id,
      data.material_id,
      data.width_cm,
      data.height_cm,
      data.quantity || 1,
      data.final_price,
      data.note,
      data.created_by
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE pricing_fixed_prices
     SET final_price = $1,
         note = $2,
         updated_at = NOW()
     WHERE id = $3
     RETURNING *`,
    [data.final_price, data.note, id]
  );
  return result.rows[0];
}

async function remove(id) {
  await db.query('DELETE FROM pricing_fixed_prices WHERE id = $1', [id]);
}

module.exports = {
  findAll,
  findById,
  findBySpec,
  create,
  update,
  remove
};
