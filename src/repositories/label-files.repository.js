const db = require('../config/db');

async function create(data) {
  const result = await db.query(
    `INSERT INTO label_files
     (label_template_id, label_template_paper_config_id, file_type, original_name,
      file_path, mime_type, file_size_bytes, version_label, is_current, note, uploaded_by)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING *`,
    [
      data.label_template_id,
      data.label_template_paper_config_id || null,
      data.file_type,
      data.original_name,
      data.file_path,
      data.mime_type || null,
      data.file_size_bytes || null,
      data.version_label || null,
      data.is_current !== false,
      data.note || null,
      data.uploaded_by || null
    ]
  );
  return result.rows[0];
}

async function getByTemplateAndType(templateId, fileType) {
  const result = await db.query(
    `SELECT * FROM label_files
     WHERE label_template_id = $1 AND file_type = $2 AND is_current = true
     ORDER BY uploaded_at DESC
     LIMIT 1`,
    [templateId, fileType]
  );
  return result.rows[0];
}

async function getByConfigAndType(configId, fileType) {
  const result = await db.query(
    `SELECT * FROM label_files
     WHERE label_template_paper_config_id = $1 AND file_type = $2 AND is_current = true
     ORDER BY uploaded_at DESC
     LIMIT 1`,
    [configId, fileType]
  );
  return result.rows[0];
}

async function getById(id) {
  const result = await db.query(
    'SELECT * FROM label_files WHERE id = $1',
    [id]
  );
  return result.rows[0];
}

async function markOldVersionsAsNotCurrent(templateId, fileType) {
  await db.query(
    `UPDATE label_files
     SET is_current = false
     WHERE label_template_id = $1 AND file_type = $2 AND is_current = true`,
    [templateId, fileType]
  );
}

module.exports = {
  create,
  getByTemplateAndType,
  getByConfigAndType,
  getById,
  markOldVersionsAsNotCurrent
};
