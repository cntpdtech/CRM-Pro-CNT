const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const pricingMaterialsController = require('../controllers/pricing-materials.controller');

// All routes require authentication
router.use(verifyToken);

// GET /api/pricing-materials - List all materials
router.get('/', pricingMaterialsController.list);

// GET /api/pricing-materials/:id - Get one material
router.get('/:id', pricingMaterialsController.getOne);

// POST /api/pricing-materials - Create material (admin only)
router.post('/', requireAdmin, pricingMaterialsController.create);

// PATCH /api/pricing-materials/:id - Update material (admin only)
router.patch('/:id', requireAdmin, pricingMaterialsController.update);

// DELETE /api/pricing-materials/:id - Delete material (admin only)
router.delete('/:id', requireAdmin, pricingMaterialsController.remove);

module.exports = router;
