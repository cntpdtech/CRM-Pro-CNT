const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const pricingServicesController = require('../controllers/pricing-services.controller');

// All routes require authentication
router.use(verifyToken);

// GET /api/pricing-services - List all services
router.get('/', pricingServicesController.list);

// GET /api/pricing-services/:id - Get one service
router.get('/:id', pricingServicesController.getOne);

// POST /api/pricing-services - Create service (admin only)
router.post('/', requireAdmin, pricingServicesController.create);

// PATCH /api/pricing-services/:id - Update service (admin only)
router.patch('/:id', requireAdmin, pricingServicesController.update);

// DELETE /api/pricing-services/:id - Delete service (admin only)
router.delete('/:id', requireAdmin, pricingServicesController.remove);

module.exports = router;
