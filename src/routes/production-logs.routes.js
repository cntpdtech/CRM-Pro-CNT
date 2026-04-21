const express = require('express');
const router = express.Router();
const controller = require('../controllers/production-logs.controller');
const { verifyToken } = require('../middleware/auth');

router.post('/', verifyToken, controller.updateProduction);
router.get('/', verifyToken, controller.listAll);
router.get('/item/:itemId', verifyToken, controller.listByOrderItem);
router.get('/order/:orderId', verifyToken, controller.listByOrder);

module.exports = router;
