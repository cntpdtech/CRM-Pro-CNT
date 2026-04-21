const express = require('express');
const router = express.Router();
const controller = require('../controllers/order-items.controller');
const { verifyToken, requireAdmin } = require('../middleware/auth');

router.get('/order/:orderId', verifyToken, controller.listByOrder);
router.get('/:id', verifyToken, controller.getOne);
router.post('/', verifyToken, controller.create);
router.patch('/:id', verifyToken, controller.update);
router.delete('/:id', verifyToken, requireAdmin, controller.remove);

module.exports = router;
