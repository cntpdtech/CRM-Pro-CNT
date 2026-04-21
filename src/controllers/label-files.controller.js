const labelFilesRepo = require('../repositories/label-files.repository');
const path = require('path');
const fs = require('fs').promises;

async function uploadFile(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const { label_template_id, label_template_paper_config_id, file_type, note } = req.body;

    if (!label_template_id || !file_type) {
      return res.status(400).json({ error: 'label_template_id and file_type are required' });
    }

    if (!['print', 'die_cut'].includes(file_type)) {
      return res.status(400).json({ error: 'file_type must be "print" or "die_cut"' });
    }

    // Mark old versions as not current
    await labelFilesRepo.markOldVersionsAsNotCurrent(label_template_id, file_type);

    // Create new file record
    const fileData = {
      label_template_id: parseInt(label_template_id),
      label_template_paper_config_id: label_template_paper_config_id ? parseInt(label_template_paper_config_id) : null,
      file_type,
      original_name: req.file.originalname,
      file_path: req.file.path,
      mime_type: req.file.mimetype,
      file_size_bytes: req.file.size,
      is_current: true,
      note: note || null,
      uploaded_by: req.user?.id || null
    };

    const file = await labelFilesRepo.create(fileData);

    res.status(201).json(file);
  } catch (error) {
    console.error('Upload file error:', error);
    res.status(500).json({ error: 'Failed to upload file' });
  }
}

async function downloadFile(req, res) {
  try {
    const { id } = req.params;
    const file = await labelFilesRepo.getById(id);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    // Check if file exists on disk
    try {
      await fs.access(file.file_path);
    } catch (err) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.download(file.file_path, file.original_name);
  } catch (error) {
    console.error('Download file error:', error);
    res.status(500).json({ error: 'Failed to download file' });
  }
}

async function getFileByTemplateAndType(req, res) {
  try {
    const { templateId, fileType } = req.params;

    if (!['print', 'die_cut'].includes(fileType)) {
      return res.status(400).json({ error: 'file_type must be "print" or "die_cut"' });
    }

    const file = await labelFilesRepo.getByTemplateAndType(templateId, fileType);

    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.json(file);
  } catch (error) {
    console.error('Get file error:', error);
    res.status(500).json({ error: 'Failed to get file' });
  }
}

module.exports = {
  uploadFile,
  downloadFile,
  getFileByTemplateAndType
};
