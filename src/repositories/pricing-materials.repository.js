const db = require('../config/db');

async function findAll(filters = {}) {
  let query = `SELECT * FROM pricing_materials WHERE 1=1`;
  const params = [];
  let paramCount = 0;

  if (filters.category) {
    paramCount++;
    query += ` AND category = $${paramCount}`;
    params.push(filters.category);
  }

  if (filters.active !== undefined) {
    paramCount++;
    query += ` AND active = $${paramCount}`;
    params.push(filters.active);
  }

  query += ` ORDER BY category ASC, name ASC`;

  const result = await db.query(query, params);
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT * FROM pricing_materials WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO pricing_materials (
      name, unit_type, roll_widths, price_per_m2,
      off_width_surcharge_pct, category, description
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      data.name,
      data.unit_type || 'm2',
      JSON.stringify(data.roll_widths || []),
      data.price_per_m2 || 0,
      data.off_width_surcharge_pct || 0,
      data.category,
      data.description
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE pricing_materials
    SET name = $1,
        unit_type = $2,
        roll_widths = $3,
        price_per_m2 = $4,
        off_width_surcharge_pct = $5,
        category = $6,
        description = $7,
        active = $8,
        updated_at = NOW()
    WHERE id = $9
    RETURNING *`,
    [
      data.name,
      data.unit_type,
      JSON.stringify(data.roll_widths),
      data.price_per_m2,
      data.off_width_surcharge_pct,
      data.category,
      data.description,
      data.active !== undefined ? data.active : true,
      id
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  // Check if material is used in any product links
  const checkResult = await db.query(
    'SELECT id FROM pricing_product_materials WHERE material_id = $1 LIMIT 1',
    [id]
  );

  if (checkResult.rows.length > 0) {
    throw new Error('Cannot delete material that is linked to products');
  }

  await db.query('DELETE FROM pricing_materials WHERE id = $1', [id]);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
