const db = require('../config/db');

async function findAll(filters = {}) {
  let query = `SELECT * FROM pricing_services WHERE 1=1`;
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
    `SELECT * FROM pricing_services WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO pricing_services (
      name, description, category, price_per_m2, min_charge
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *`,
    [
      data.name,
      data.description,
      data.category,
      data.price_per_m2 || 0,
      data.min_charge || 0
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE pricing_services
    SET name = $1,
        description = $2,
        category = $3,
        price_per_m2 = $4,
        min_charge = $5,
        active = $6,
        updated_at = NOW()
    WHERE id = $7
    RETURNING *`,
    [
      data.name,
      data.description,
      data.category,
      data.price_per_m2,
      data.min_charge,
      data.active !== undefined ? data.active : true,
      id
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  // Check if service is used in any recipe steps
  const checkResult = await db.query(
    'SELECT id FROM pricing_recipe_steps WHERE service_id = $1 LIMIT 1',
    [id]
  );

  if (checkResult.rows.length > 0) {
    throw new Error('Cannot delete service that is used in recipes');
  }

  await db.query('DELETE FROM pricing_services WHERE id = $1', [id]);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
