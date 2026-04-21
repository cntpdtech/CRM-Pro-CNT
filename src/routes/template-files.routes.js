const express = require('express');
const router = express.Router({ mergeParams: true });
const templateFilesController = require('../controllers/template-files.controller');
const { verifyToken, requireAdmin } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.use(verifyToken);

router.get('/', templateFilesController.list);
router.post('/', requireAdmin, upload.single('file'), templateFilesController.upload);
router.get('/:fileId/download', templateFilesController.download);
router.patch('/:fileId/rename', requireAdmin, templateFilesController.rename);

module.exports = router;
