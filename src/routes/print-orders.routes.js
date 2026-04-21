const express = require('express');
const router = express.Router();
const printOrdersController = require('../controllers/print-orders.controller');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Create print order (ra lệnh in)
router.post('/', printOrdersController.createPrintOrder);

// Get pending print orders (lệnh đang chờ)
router.get('/pending', printOrdersController.getPendingPrintOrders);

// Get print orders by order item (lịch sử lệnh in của một item)
router.get('/item/:itemId', printOrdersController.getPrintOrdersByItem);

// Start printing (bắt đầu in)
router.post('/:id/start', printOrdersController.startPrinting);

// Complete print order (xác nhận xong)
router.post('/:id/complete', printOrdersController.completePrintOrder);

// Cancel print order (hủy lệnh)
router.post('/:id/cancel', printOrdersController.cancelPrintOrder);

// Update print order (sửa lệnh - chỉ pending)
router.patch('/:id', printOrdersController.updatePrintOrder);

// Delete print order (xóa lệnh - chỉ pending)
router.delete('/:id', printOrdersController.deletePrintOrder);

module.exports = router;
