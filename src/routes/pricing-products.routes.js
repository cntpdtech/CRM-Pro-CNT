const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const pricingProductsController = require('../controllers/pricing-products.controller');

// All routes require authentication
router.use(verifyToken);

// GET /api/pricing-products - List all products
router.get('/', pricingProductsController.list);

// GET /api/pricing-products/:id - Get one product with materials
router.get('/:id', pricingProductsController.getOne);

// POST /api/pricing-products - Create product (admin only)
router.post('/', requireAdmin, pricingProductsController.create);

// PATCH /api/pricing-products/:id - Update product (admin only)
router.patch('/:id', requireAdmin, pricingProductsController.update);

// DELETE /api/pricing-products/:id - Delete product (admin only)
router.delete('/:id', requireAdmin, pricingProductsController.remove);

// GET /api/pricing-products/:id/materials - Get materials for product
router.get('/:id/materials', pricingProductsController.getMaterials);

// POST /api/pricing-products/:id/materials - Link material to product (admin only)
router.post('/:id/materials', requireAdmin, pricingProductsController.linkMaterial);

// DELETE /api/pricing-products/:id/materials - Unlink material from product (admin only)
router.delete('/:id/materials', requireAdmin, pricingProductsController.unlinkMaterial);

// GET /api/pricing-products/by-material/:materialId - Get products by material
router.get('/by-material/:materialId', pricingProductsController.getProductsByMaterial);

module.exports = router;
