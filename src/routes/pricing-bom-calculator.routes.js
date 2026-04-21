const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const pricingBOMCalculatorController = require('../controllers/pricing-bom-calculator.controller');

// All routes require authentication
router.use(verifyToken);

// POST /api/pricing-bom-calculator/calculate - Calculate pricing using BOM recipe
router.post('/calculate', pricingBOMCalculatorController.calculateBOM);

module.exports = router;
