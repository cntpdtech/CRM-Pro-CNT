const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const pricingCalculatorController = require('../controllers/pricing-calculator.controller');

// All routes require authentication
router.use(verifyToken);

// POST /api/pricing-calculator/calculate - Calculate pricing
router.post('/calculate', pricingCalculatorController.calculate);

module.exports = router;
