const db = require('../config/db');

async function getByTemplate(templateId) {
  const result = await db.query(
    `SELECT * FROM label_template_price_tiers
     WHERE label_template_id = $1
     ORDER BY min_quantity ASC`,
    [templateId]
  );
  return result.rows;
}

async function getById(id) {
  const result = await db.query(
    `SELECT * FROM label_template_price_tiers WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findPriceTier(templateId, quantity) {
  const result = await db.query(
    `SELECT * FROM label_template_price_tiers
     WHERE label_template_id = $1
       AND min_quantity <= $2
       AND (max_quantity IS NULL OR max_quantity >= $2)
     ORDER BY min_quantity DESC
     LIMIT 1`,
    [templateId, quantity]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO label_template_price_tiers (
      label_template_id,
      min_quantity,
      max_quantity,
      unit_price,
      total_price,
      note
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      data.label_template_id,
      data.min_quantity,
      data.max_quantity,
      data.unit_price,
      data.total_price,
      data.note
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE label_template_price_tiers
     SET min_quantity = $2,
         max_quantity = $3,
         unit_price = $4,
         total_price = $5,
         note = $6
     WHERE id = $1
     RETURNING *`,
    [
      id,
      data.min_quantity,
      data.max_quantity,
      data.unit_price,
      data.total_price,
      data.note
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  await db.query(
    `DELETE FROM label_template_price_tiers WHERE id = $1`,
    [id]
  );
}

module.exports = {
  getByTemplate,
  getById,
  findPriceTier,
  create,
  update,
  remove
};
