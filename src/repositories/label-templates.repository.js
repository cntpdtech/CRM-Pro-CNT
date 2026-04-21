const db = require('../config/db');

async function getAll() {
  const result = await db.query(
    `SELECT lt.id, lt.template_name, lt.product_name, lt.kiotviet_item_code,
            lt.size_label, lt.width_mm, lt.height_mm, lt.material_type,
            lt.product_id, pp.name AS product_name_linked,
            lt.material_id, m.name AS material_name_linked,
            lt.note, lt.active, lt.created_at, lt.updated_at
     FROM label_templates lt
     LEFT JOIN pricing_products pp ON pp.id = lt.product_id
     LEFT JOIN materials m ON m.id = lt.material_id
     WHERE lt.active = true
     ORDER BY lt.created_at DESC`
  );
  return result.rows;
}

async function getById(id) {
  const result = await db.query(
    `SELECT lt.id, lt.template_name, lt.product_name, lt.kiotviet_item_code,
            lt.size_label, lt.width_mm, lt.height_mm, lt.material_type,
            lt.product_id, pp.name AS product_name_linked,
            lt.material_id, m.name AS material_name_linked,
            lt.note, lt.active, lt.created_at, lt.updated_at
     FROM label_templates lt
     LEFT JOIN pricing_products pp ON pp.id = lt.product_id
     LEFT JOIN materials m ON m.id = lt.material_id
     WHERE lt.id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO label_templates
     (template_name, product_name, kiotviet_item_code, size_label,
      width_mm, height_mm, material_type, note, product_id, material_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
     RETURNING *`,
    [
      data.template_name,
      data.product_name,
      data.kiotviet_item_code,
      data.size_label,
      data.width_mm,
      data.height_mm,
      data.material_type,
      data.note,
      data.product_id,
      data.material_id
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE label_templates
     SET template_name = $1, product_name = $2, kiotviet_item_code = $3,
         size_label = $4, width_mm = $5, height_mm = $6,
         material_type = $7, note = $8,
         product_id = $9, material_id = $10,
         updated_at = NOW()
     WHERE id = $11
     RETURNING *`,
    [
      data.template_name,
      data.product_name,
      data.kiotviet_item_code,
      data.size_label,
      data.width_mm,
      data.height_mm,
      data.material_type,
      data.note,
      data.product_id,
      data.material_id,
      id
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  await db.query(
    'UPDATE label_templates SET active = false WHERE id = $1',
    [id]
  );
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
