const db = require('../config/db');

async function getAll() {
  const result = await db.query(
    `SELECT id, name, width_mm, height_mm, unit, is_common, note, active, created_at
     FROM paper_sizes
     WHERE active = true
     ORDER BY is_common DESC, name ASC`
  );
  return result.rows;
}

async function getById(id) {
  const result = await db.query(
    `SELECT id, name, width_mm, height_mm, unit, is_common, note, active, created_at
     FROM paper_sizes
     WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO paper_sizes (name, width_mm, height_mm, unit, is_common, note)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING *`,
    [data.name, data.width_mm, data.height_mm, data.unit || 'mm', data.is_common || false, data.note]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE paper_sizes
     SET name = $1, width_mm = $2, height_mm = $3, unit = $4, is_common = $5, note = $6
     WHERE id = $7
     RETURNING *`,
    [data.name, data.width_mm, data.height_mm, data.unit, data.is_common, data.note, id]
  );
  return result.rows[0];
}

async function remove(id) {
  await db.query('UPDATE paper_sizes SET active = false WHERE id = $1', [id]);
}

module.exports = {
  getAll,
  getById,
  create,
  update,
  remove
};
