const db = require('../config/db');

/**
 * Processing Services Repository
 * Quản lý bảng giá dịch vụ
 */

async function findAll() {
  const result = await db.query(
    `SELECT id, name, category, description, price_type,
            base_price_per_m2, base_fixed_price,
            dealer_price_per_m2, dealer_fixed_price,
            retail_margin_pct, retail_price_per_m2, retail_fixed_price,
            active, created_at, updated_at
     FROM processing_services
     ORDER BY category, name`
  );
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT id, name, category, description, price_type,
            base_price_per_m2, base_fixed_price,
            dealer_price_per_m2, dealer_fixed_price,
            retail_margin_pct, retail_price_per_m2, retail_fixed_price,
            active, created_at, updated_at
     FROM processing_services
     WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findByCategory(category) {
  const result = await db.query(
    `SELECT id, name, category, description, price_type,
            base_price_per_m2, base_fixed_price,
            dealer_price_per_m2, dealer_fixed_price,
            retail_margin_pct, retail_price_per_m2, retail_fixed_price,
            active
     FROM processing_services
     WHERE category = $1 AND active = TRUE
     ORDER BY name`,
    [category]
  );
  return result.rows;
}

async function create(data) {
  const {
    name,
    category,
    description,
    price_type,
    base_price_per_m2,
    base_fixed_price,
    retail_margin_pct
  } = data;

  const result = await db.query(
    `INSERT INTO processing_services
     (name, category, description, price_type, base_price_per_m2, base_fixed_price, retail_margin_pct)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, category, description, price_type,
               base_price_per_m2, base_fixed_price,
               dealer_price_per_m2, dealer_fixed_price,
               retail_margin_pct, retail_price_per_m2, retail_fixed_price, active`,
    [
      name,
      category,
      description,
      price_type || 'per_m2',
      base_price_per_m2 || 0,
      base_fixed_price || 0,
      retail_margin_pct || 30
    ]
  );

  return result.rows[0];
}

async function update(id, data) {
  const {
    name,
    category,
    description,
    price_type,
    base_price_per_m2,
    base_fixed_price,
    retail_margin_pct,
    active
  } = data;

  const result = await db.query(
    `UPDATE processing_services
     SET name = COALESCE($1, name),
         category = COALESCE($2, category),
         description = COALESCE($3, description),
         price_type = COALESCE($4, price_type),
         base_price_per_m2 = COALESCE($5, base_price_per_m2),
         base_fixed_price = COALESCE($6, base_fixed_price),
         retail_margin_pct = COALESCE($7, retail_margin_pct),
         active = COALESCE($8, active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $9
     RETURNING id, name, category, description, price_type,
               base_price_per_m2, base_fixed_price,
               dealer_price_per_m2, dealer_fixed_price,
               retail_margin_pct, retail_price_per_m2, retail_fixed_price, active`,
    [name, category, description, price_type, base_price_per_m2, base_fixed_price, retail_margin_pct, active, id]
  );

  return result.rows[0];
}

async function remove(id) {
  await db.query('DELETE FROM processing_services WHERE id = $1', [id]);
}

module.exports = {
  findAll,
  findById,
  findByCategory,
  create,
  update,
  remove
};
