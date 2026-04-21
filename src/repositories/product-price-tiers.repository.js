const db = require('../config/db');

// Get all price tiers for a product
async function getByProduct(productId) {
  const result = await db.query(
    `SELECT * FROM product_price_tiers
     WHERE product_id = $1
     ORDER BY min_quantity ASC`,
    [productId]
  );
  return result.rows;
}

// Get price tier by ID
async function getById(id) {
  const result = await db.query(
    'SELECT * FROM product_price_tiers WHERE id = $1',
    [id]
  );
  return result.rows[0];
}

// Find applicable price tier for a quantity
async function findPriceTier(productId, quantity) {
  const result = await db.query(
    `SELECT * FROM product_price_tiers
     WHERE product_id = $1
       AND min_quantity <= $2
       AND (max_quantity IS NULL OR max_quantity >= $2)
     ORDER BY min_quantity DESC
     LIMIT 1`,
    [productId, quantity]
  );
  return result.rows[0];
}

// Create price tier
async function create(data) {
  const { product_id, min_quantity, max_quantity, unit_price, total_price, note } = data;

  const result = await db.query(
    `INSERT INTO product_price_tiers
     (product_id, min_quantity, max_quantity, unit_price, total_price, note)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [product_id, min_quantity, max_quantity || null, unit_price, total_price, note || null]
  );
  return result.rows[0];
}

// Update price tier
async function update(id, data) {
  const { min_quantity, max_quantity, unit_price, total_price, note } = data;

  const result = await db.query(
    `UPDATE product_price_tiers
     SET min_quantity = $1,
         max_quantity = $2,
         unit_price = $3,
         total_price = $4,
         note = $5,
         updated_at = NOW()
     WHERE id = $6
     RETURNING *`,
    [min_quantity, max_quantity || null, unit_price, total_price, note || null, id]
  );
  return result.rows[0];
}

// Delete price tier
async function remove(id) {
  await db.query('DELETE FROM product_price_tiers WHERE id = $1', [id]);
}

// Delete all price tiers for a product
async function removeByProduct(productId) {
  await db.query('DELETE FROM product_price_tiers WHERE product_id = $1', [productId]);
}

module.exports = {
  getByProduct,
  getById,
  findPriceTier,
  create,
  update,
  remove,
  removeByProduct
};
