const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const labelFilesController = require('../controllers/label-files.controller');
const { authenticateToken } = require('../middleware/auth');

// Ensure upload directory exists
const uploadDir = process.env.UPLOAD_DIR || './uploads';
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, 'label-' + uniqueSuffix + ext);
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max
  },
  fileFilter: (req, file, cb) => {
    // Allow common design file formats
    const allowedMimes = [
      'application/pdf',
      'application/postscript', // AI/EPS
      'image/svg+xml',
      'application/x-coreldraw', // CDR
      'application/vnd.corel-draw',
      'image/png',
      'image/jpeg'
    ];

    if (allowedMimes.includes(file.mimetype) || file.originalname.match(/\.(pdf|ai|eps|svg|cdr|png|jpg|jpeg)$/i)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Allowed: PDF, AI, EPS, SVG, CDR, PNG, JPG'));
    }
  }
});

// Routes
router.post('/upload', authenticateToken, upload.single('file'), labelFilesController.uploadFile);
router.get('/download/:id', authenticateToken, labelFilesController.downloadFile);
router.get('/template/:templateId/:fileType', authenticateToken, labelFilesController.getFileByTemplateAndType);

module.exports = router;
