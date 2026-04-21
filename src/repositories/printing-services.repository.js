const db = require('../config/db');

/**
 * Printing Services Repository
 * Quản lý bảng giá in KTS
 */

async function findAll() {
  const result = await db.query(
    `SELECT id, name, category, description, base_price_per_m2,
            dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
            active, created_at, updated_at
     FROM printing_services
     ORDER BY category, name`
  );
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT id, name, category, description, base_price_per_m2,
            dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
            active, created_at, updated_at
     FROM printing_services
     WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findByCategory(category) {
  const result = await db.query(
    `SELECT id, name, category, description, base_price_per_m2,
            dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
            active
     FROM printing_services
     WHERE category = $1 AND active = TRUE
     ORDER BY name`,
    [category]
  );
  return result.rows;
}

async function create(data) {
  const { name, category, description, base_price_per_m2, retail_margin_pct } = data;

  const result = await db.query(
    `INSERT INTO printing_services
     (name, category, description, base_price_per_m2, retail_margin_pct)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, category, description, base_price_per_m2,
               dealer_price_per_m2, retail_margin_pct, retail_price_per_m2, active`,
    [name, category, description, base_price_per_m2, retail_margin_pct || 30]
  );

  return result.rows[0];
}

async function update(id, data) {
  const { name, category, description, base_price_per_m2, retail_margin_pct, active } = data;

  const result = await db.query(
    `UPDATE printing_services
     SET name = COALESCE($1, name),
         category = COALESCE($2, category),
         description = COALESCE($3, description),
         base_price_per_m2 = COALESCE($4, base_price_per_m2),
         retail_margin_pct = COALESCE($5, retail_margin_pct),
         active = COALESCE($6, active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $7
     RETURNING id, name, category, description, base_price_per_m2,
               dealer_price_per_m2, retail_margin_pct, retail_price_per_m2, active`,
    [name, category, description, base_price_per_m2, retail_margin_pct, active, id]
  );

  return result.rows[0];
}

async function remove(id) {
  await db.query('DELETE FROM printing_services WHERE id = $1', [id]);
}

module.exports = {
  findAll,
  findById,
  findByCategory,
  create,
  update,
  remove
};
