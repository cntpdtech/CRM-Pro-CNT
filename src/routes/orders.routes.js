const express = require('express');
const router = express.Router();
const controller = require('../controllers/orders.controller');
const { verifyToken, requireAdmin } = require('../middleware/auth');

router.get('/', verifyToken, controller.list);
router.get('/:id', verifyToken, controller.getOne);
router.post('/', verifyToken, controller.create);
router.patch('/:id', verifyToken, controller.update);
router.delete('/:id', verifyToken, requireAdmin, controller.remove);

module.exports = router;
