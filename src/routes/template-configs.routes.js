const express = require('express');
const router = express.Router();
const controller = require('../controllers/template-configs.controller');
const { verifyToken, requireAdmin } = require('../middleware/auth');

router.get('/template/:templateId', verifyToken, controller.listByTemplate);
router.get('/:id', verifyToken, controller.getOne);
router.post('/', verifyToken, requireAdmin, controller.create);
router.patch('/:id', verifyToken, requireAdmin, controller.update);
router.delete('/:id', verifyToken, requireAdmin, controller.remove);

module.exports = router;
