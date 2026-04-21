const fs = require('fs');
const path = require('path');
const config = require('../config/env');
const labelTemplatesRepo = require('../repositories/label-templates.repository');
const templateFilesRepo = require('../repositories/template-files.repository');

const ALLOWED_TYPES = ['print', 'die_cut'];
const ALLOWED_EXTENSIONS_BY_TYPE = {
  print: new Set(['.pdf']),
  die_cut: new Set(['.plt'])
};

function safeBaseName(fileName) {
  return path.basename(fileName).replace(/[^\w.\-\s]/g, '_');
}

function validateUpload(file, fileType) {
  if (!file) return 'File is required';
  if (!ALLOWED_TYPES.includes(fileType)) return 'Invalid file type';

  const ext = path.extname(file.originalname || '').toLowerCase();
  const allowedExtensions = ALLOWED_EXTENSIONS_BY_TYPE[fileType] || new Set();

  if (!allowedExtensions.has(ext)) {
    if (fileType === 'print') {
      return 'File in chỉ hỗ trợ định dạng .pdf';
    }
    if (fileType === 'die_cut') {
      return 'File bế chỉ hỗ trợ định dạng .plt';
    }
    return 'Unsupported file extension';
  }

  if (file.size > 20 * 1024 * 1024) {
    return 'File size exceeds 20MB';
  }

  return null;
}

async function upload(req, res) {
  try {
    const templateId = parseInt(req.params.id, 10);
    const { file_type } = req.body;

    if (!templateId) {
      return res.status(400).json({ error: 'Invalid template id' });
    }

    const template = await labelTemplatesRepo.getById(templateId);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    const validationError = validateUpload(req.file, file_type);
    if (validationError) {
      return res.status(400).json({ error: validationError });
    }

    const uploadDir = path.resolve(config.uploadDir, 'label-files', String(templateId));
    fs.mkdirSync(uploadDir, { recursive: true });

    const ext = path.extname(req.file.originalname).toLowerCase();
    const safeName = safeBaseName(path.parse(req.file.originalname).name);
    const finalName = `${Date.now()}-${file_type}-${safeName}${ext}`;
    const finalPath = path.join(uploadDir, finalName);

    fs.writeFileSync(finalPath, req.file.buffer);

    const row = await templateFilesRepo.create({
      label_template_id: templateId,
      file_type,
      original_name: req.file.originalname,
      file_path: finalPath,
      mime_type: req.file.mimetype,
      file_size_bytes: req.file.size,
      uploaded_by: req.user?.id || null
    });

    res.status(201).json(row);
  } catch (err) {
    console.error('Upload template file error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function list(req, res) {
  try {
    const templateId = parseInt(req.params.id, 10);
    if (!templateId) {
      return res.status(400).json({ error: 'Invalid template id' });
    }

    const files = await templateFilesRepo.getByTemplateId(templateId);
    res.json(files);
  } catch (err) {
    console.error('List template files error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function download(req, res) {
  try {
    const fileId = parseInt(req.params.fileId, 10);
    if (!fileId) {
      return res.status(400).json({ error: 'Invalid file id' });
    }

    const file = await templateFilesRepo.getById(fileId);
    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    if (!fs.existsSync(file.file_path)) {
      return res.status(404).json({ error: 'File not found on disk' });
    }

    res.download(file.file_path, file.original_name);
  } catch (err) {
    console.error('Download template file error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function rename(req, res) {
  try {
    const fileId = parseInt(req.params.fileId, 10);
    const { new_name } = req.body;

    if (!fileId) {
      return res.status(400).json({ error: 'Invalid file id' });
    }

    if (!new_name || !new_name.trim()) {
      return res.status(400).json({ error: 'New name is required' });
    }

    const file = await templateFilesRepo.getById(fileId);
    if (!file) {
      return res.status(404).json({ error: 'File not found' });
    }

    const sanitizedName = safeBaseName(new_name.trim());
    const updated = await templateFilesRepo.update(fileId, {
      original_name: sanitizedName
    });

    res.json(updated);
  } catch (err) {
    console.error('Rename template file error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  upload,
  list,
  download,
  rename
};
