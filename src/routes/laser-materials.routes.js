const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const laserMaterialsController = require('../controllers/laser-materials.controller');

// All routes require authentication
router.use(verifyToken);

// ===== SPECIFIC ROUTES (MUST BE BEFORE :id ROUTES) =====

// POST /api/laser-materials/calculate - Calculate laser cutting price
router.post('/calculate', laserMaterialsController.calculatePrice);

// POST /api/laser-materials/calculate-detailed - Calculate detailed price with options
router.post('/calculate-detailed', laserMaterialsController.calculateDetailedPrice);

// POST /api/laser-materials/quick-calc - Quick calculation from menu
router.post('/quick-calc', laserMaterialsController.quickCalculate);

// GET /api/laser-materials/options - Get all production options
router.get('/options', laserMaterialsController.getAllProductionOptions);

// GET /api/laser-materials/options/:type - Get production options by type
router.get('/options/:type', laserMaterialsController.getProductionOptionsByType);

// GET /api/laser-materials/history - Get price calculation history
router.get('/history', laserMaterialsController.getPriceHistory);

// ===== GENERAL CRUD ROUTES =====

// GET /api/laser-materials - Get all materials
router.get('/', laserMaterialsController.getAllMaterials);

// GET /api/laser-materials/:id - Get material by ID
router.get('/:id', laserMaterialsController.getMaterialById);

// POST /api/laser-materials - Create new material (admin only)
router.post('/', requireAdmin, laserMaterialsController.createMaterial);

// PATCH /api/laser-materials/:id - Update material (admin only)
router.patch('/:id', requireAdmin, laserMaterialsController.updateMaterial);

// DELETE /api/laser-materials/:id - Delete material (admin only)
router.delete('/:id', requireAdmin, laserMaterialsController.deleteMaterial);

module.exports = router;
