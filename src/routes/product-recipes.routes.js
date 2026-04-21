const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const productRecipesController = require('../controllers/product-recipes.controller');

// All routes require authentication
router.use(verifyToken);

// ===== PRINTING SERVICES =====

// GET /api/product-recipes/printing - Get all printing services
router.get('/printing', productRecipesController.getAllPrintingServices);

// GET /api/product-recipes/printing/:id - Get printing service by ID
router.get('/printing/:id', productRecipesController.getPrintingServiceById);

// POST /api/product-recipes/printing - Create printing service (admin only)
router.post('/printing', requireAdmin, productRecipesController.createPrintingService);

// PATCH /api/product-recipes/printing/:id - Update printing service (admin only)
router.patch('/printing/:id', requireAdmin, productRecipesController.updatePrintingService);

// DELETE /api/product-recipes/printing/:id - Delete printing service (admin only)
router.delete('/printing/:id', requireAdmin, productRecipesController.deletePrintingService);

// ===== PROCESSING SERVICES =====

// GET /api/product-recipes/processing - Get all processing services
router.get('/processing', productRecipesController.getAllProcessingServices);

// GET /api/product-recipes/processing/:id - Get processing service by ID
router.get('/processing/:id', productRecipesController.getProcessingServiceById);

// POST /api/product-recipes/processing - Create processing service (admin only)
router.post('/processing', requireAdmin, productRecipesController.createProcessingService);

// PATCH /api/product-recipes/processing/:id - Update processing service (admin only)
router.patch('/processing/:id', requireAdmin, productRecipesController.updateProcessingService);

// DELETE /api/product-recipes/processing/:id - Delete processing service (admin only)
router.delete('/processing/:id', requireAdmin, productRecipesController.deleteProcessingService);

// ===== PRODUCT RECIPES =====

// POST /api/product-recipes/:id/calculate - Calculate recipe price
router.post('/:id/calculate', productRecipesController.calculateRecipePrice);

// POST /api/product-recipes/:id/items - Add item to recipe (admin only)
router.post('/:id/items', requireAdmin, productRecipesController.addRecipeItem);

// DELETE /api/product-recipes/items/:itemId - Delete recipe item (admin only)
router.delete('/items/:itemId', requireAdmin, productRecipesController.deleteRecipeItem);

// GET /api/product-recipes - Get all recipes
router.get('/', productRecipesController.getAllRecipes);

// GET /api/product-recipes/:id - Get recipe by ID
router.get('/:id', productRecipesController.getRecipeById);

// POST /api/product-recipes - Create recipe (admin only)
router.post('/', requireAdmin, productRecipesController.createRecipe);

// PATCH /api/product-recipes/:id - Update recipe (admin only)
router.patch('/:id', requireAdmin, productRecipesController.updateRecipe);

// DELETE /api/product-recipes/:id - Delete recipe (admin only)
router.delete('/:id', requireAdmin, productRecipesController.deleteRecipe);

module.exports = router;
