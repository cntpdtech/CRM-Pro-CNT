const db = require('../config/db');

async function getByTemplateId(templateId) {
  const result = await db.query(
    `SELECT c.id, c.label_template_id, c.paper_size_id, c.labels_per_sheet,
            c.is_active_version, c.note, c.created_at, c.updated_at,
            p.name as paper_size_name, p.width_mm, p.height_mm
     FROM label_template_paper_configs c
     JOIN paper_sizes p ON c.paper_size_id = p.id
     WHERE c.label_template_id = $1
     ORDER BY c.created_at DESC`,
    [templateId]
  );
  return result.rows;
}

async function getById(id) {
  const result = await db.query(
    `SELECT c.id, c.label_template_id, c.paper_size_id, c.labels_per_sheet,
            c.is_active_version, c.note, c.created_at, c.updated_at,
            p.name as paper_size_name, p.width_mm, p.height_mm
     FROM label_template_paper_configs c
     JOIN paper_sizes p ON c.paper_size_id = p.id
     WHERE c.id = $1`,
    [id]
  );
  return result.rows[0];
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO label_template_paper_configs
     (label_template_id, paper_size_id, labels_per_sheet, is_active_version, note)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING *`,
    [
      data.label_template_id,
      data.paper_size_id,
      data.labels_per_sheet,
      data.is_active_version !== undefined ? data.is_active_version : true,
      data.note
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE label_template_paper_configs
     SET labels_per_sheet = $1, is_active_version = $2, note = $3, updated_at = NOW()
     WHERE id = $4
     RETURNING *`,
    [data.labels_per_sheet, data.is_active_version, data.note, id]
  );
  return result.rows[0];
}

async function remove(id) {
  await db.query('DELETE FROM label_template_paper_configs WHERE id = $1', [id]);
}

module.exports = {
  getByTemplateId,
  getById,
  create,
  update,
  remove
};
