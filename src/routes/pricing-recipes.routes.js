const express = require('express');
const router = express.Router();
const { verifyToken, requireAdmin } = require('../middleware/auth');
const pricingRecipesController = require('../controllers/pricing-recipes.controller');

// All routes require authentication
router.use(verifyToken);

// GET /api/pricing-recipes - List all recipes
router.get('/', pricingRecipesController.list);

// GET /api/pricing-recipes/:id - Get one recipe with steps
router.get('/:id', pricingRecipesController.getOne);

// POST /api/pricing-recipes - Create recipe (admin only)
router.post('/', requireAdmin, pricingRecipesController.create);

// PATCH /api/pricing-recipes/:id - Update recipe (admin only)
router.patch('/:id', requireAdmin, pricingRecipesController.update);

// DELETE /api/pricing-recipes/:id - Delete recipe (admin only)
router.delete('/:id', requireAdmin, pricingRecipesController.remove);

// Recipe Steps
// GET /api/pricing-recipes/:id/steps - Get recipe steps
router.get('/:id/steps', pricingRecipesController.getSteps);

// POST /api/pricing-recipes/:id/steps - Add step (admin only)
router.post('/:id/steps', requireAdmin, pricingRecipesController.addStep);

// PATCH /api/pricing-recipes/:id/steps/:stepId - Update step (admin only)
router.patch('/:id/steps/:stepId', requireAdmin, pricingRecipesController.updateStep);

// DELETE /api/pricing-recipes/:id/steps/:stepId - Delete step (admin only)
router.delete('/:id/steps/:stepId', requireAdmin, pricingRecipesController.removeStep);

module.exports = router;
