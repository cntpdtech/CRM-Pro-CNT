const db = require('../config/db');

async function findAll() {
  const result = await db.query(
    `SELECT * FROM materials WHERE active = TRUE ORDER BY name ASC`
  );
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT * FROM materials WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO materials (name, description)
     VALUES ($1, $2)
     RETURNING *`,
    [data.name, data.description]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE materials
     SET name = $1, description = $2
     WHERE id = $3
     RETURNING *`,
    [data.name, data.description, id]
  );
  return result.rows[0];
}

async function remove(id) {
  // Check if material is used in any templates
  const checkResult = await db.query(
    'SELECT id FROM label_templates WHERE material_id = $1 LIMIT 1',
    [id]
  );

  if (checkResult.rows.length > 0) {
    throw new Error('Cannot delete material that is used in templates');
  }

  await db.query('DELETE FROM materials WHERE id = $1', [id]);
}

module.exports = {
  findAll,
  findById,
  create,
  update,
  remove
};
