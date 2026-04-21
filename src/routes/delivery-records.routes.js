const express = require('express');
const router = express.Router();
const deliveryRecordsController = require('../controllers/delivery-records.controller');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Create delivery record(s)
router.post('/', deliveryRecordsController.createDeliveryRecord);

// Get all delivery records
router.get('/', deliveryRecordsController.getAllDeliveryRecords);

// Get deliveries by order
router.get('/order/:orderId', deliveryRecordsController.getDeliveriesByOrder);

// Get delivery by code
router.get('/:code', deliveryRecordsController.getDeliveryByCode);

module.exports = router;
