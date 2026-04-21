const db = require('../config/db');

async function setNotCurrent(templateId, fileType) {
  await db.query(
    `UPDATE label_files
     SET is_current = FALSE
     WHERE label_template_id = $1 AND file_type = $2 AND is_current = TRUE`,
    [templateId, fileType]
  );
}

async function create(data) {
  await setNotCurrent(data.label_template_id, data.file_type);

  const result = await db.query(
    `INSERT INTO label_files (
      label_template_id,
      file_type,
      original_name,
      file_path,
      mime_type,
      file_size_bytes,
      is_current,
      uploaded_by
    )
    VALUES ($1, $2, $3, $4, $5, $6, TRUE, $7)
    RETURNING *`,
    [
      data.label_template_id,
      data.file_type,
      data.original_name,
      data.file_path,
      data.mime_type,
      data.file_size_bytes,
      data.uploaded_by
    ]
  );

  return result.rows[0];
}

async function getByTemplateId(templateId) {
  const result = await db.query(
    `SELECT id, label_template_id, file_type, original_name, file_path, mime_type,
            file_size_bytes, is_current, uploaded_by, uploaded_at
     FROM label_files
     WHERE label_template_id = $1
     ORDER BY uploaded_at DESC`,
    [templateId]
  );
  return result.rows;
}

async function getCurrentByType(templateId, fileType) {
  const result = await db.query(
    `SELECT id, label_template_id, file_type, original_name, file_path, mime_type,
            file_size_bytes, is_current, uploaded_by, uploaded_at
     FROM label_files
     WHERE label_template_id = $1 AND file_type = $2 AND is_current = TRUE
     LIMIT 1`,
    [templateId, fileType]
  );
  return result.rows[0] || null;
}

async function getById(id) {
  const result = await db.query(
    `SELECT id, label_template_id, file_type, original_name, file_path, mime_type,
            file_size_bytes, is_current, uploaded_by, uploaded_at
     FROM label_files
     WHERE id = $1`,
    [id]
  );
  return result.rows[0] || null;
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE label_files
     SET original_name = $2
     WHERE id = $1
     RETURNING *`,
    [id, data.original_name]
  );
  return result.rows[0] || null;
}

module.exports = {
  create,
  getByTemplateId,
  getCurrentByType,
  getById,
  update
};
