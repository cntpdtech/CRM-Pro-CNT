const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const pricingFixedPricesController = require('../controllers/pricing-fixed-prices.controller');

// All routes require authentication
router.use(verifyToken);

// GET /api/pricing-fixed-prices - List all fixed prices
router.get('/', pricingFixedPricesController.list);

// GET /api/pricing-fixed-prices/lookup - Lookup fixed price by spec
router.get('/lookup', pricingFixedPricesController.lookup);

// GET /api/pricing-fixed-prices/:id - Get one fixed price
router.get('/:id', pricingFixedPricesController.getOne);

// POST /api/pricing-fixed-prices - Create fixed price
router.post('/', pricingFixedPricesController.create);

// PATCH /api/pricing-fixed-prices/:id - Update fixed price
router.patch('/:id', pricingFixedPricesController.update);

// DELETE /api/pricing-fixed-prices/:id - Delete fixed price (admin only)
router.delete('/:id', requireAdmin, pricingFixedPricesController.remove);

module.exports = router;
