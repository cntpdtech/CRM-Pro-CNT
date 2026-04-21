const express = require('express');
const router = express.Router();
const priceTiersController = require('../controllers/label-template-price-tiers.controller');
const { authenticateToken } = require('../middleware/auth');

// All routes require authentication
router.use(authenticateToken);

// Get all price tiers for a template
router.get('/template/:templateId', priceTiersController.getPriceTiersByTemplate);

// Find applicable price for a quantity
router.get('/template/:templateId/quantity/:quantity', priceTiersController.findPrice);

// Get price tier by ID
router.get('/:id', priceTiersController.getPriceTier);

// Create price tier
router.post('/', priceTiersController.createPriceTier);

// Update price tier
router.patch('/:id', priceTiersController.updatePriceTier);

// Delete price tier
router.delete('/:id', priceTiersController.deletePriceTier);

module.exports = router;
