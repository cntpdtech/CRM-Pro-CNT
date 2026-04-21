const priceTiersRepo = require('../repositories/label-template-price-tiers.repository');

// Get all price tiers for a template
async function getPriceTiersByTemplate(req, res) {
  try {
    const { templateId } = req.params;
    const tiers = await priceTiersRepo.getByTemplate(templateId);
    res.json(tiers);
  } catch (error) {
    console.error('Get price tiers error:', error);
    res.status(500).json({ error: 'Failed to get price tiers' });
  }
}

// Get price tier by ID
async function getPriceTier(req, res) {
  try {
    const { id } = req.params;
    const tier = await priceTiersRepo.getById(id);
    if (!tier) {
      return res.status(404).json({ error: 'Price tier not found' });
    }
    res.json(tier);
  } catch (error) {
    console.error('Get price tier error:', error);
    res.status(500).json({ error: 'Failed to get price tier' });
  }
}

// Find applicable price for a quantity
async function findPrice(req, res) {
  try {
    const { templateId, quantity } = req.params;
    const tier = await priceTiersRepo.findPriceTier(templateId, parseInt(quantity));

    if (!tier) {
      return res.status(404).json({ error: 'No price tier found for this quantity' });
    }

    res.json(tier);
  } catch (error) {
    console.error('Find price error:', error);
    res.status(500).json({ error: 'Failed to find price' });
  }
}

// Create price tier
async function createPriceTier(req, res) {
  try {
    const { label_template_id, min_quantity, max_quantity, unit_price, total_price, note } = req.body;

    if (!label_template_id || !min_quantity || unit_price === undefined || total_price === undefined) {
      return res.status(400).json({
        error: 'label_template_id, min_quantity, unit_price, and total_price are required'
      });
    }

    if (min_quantity <= 0) {
      return res.status(400).json({ error: 'min_quantity must be greater than 0' });
    }

    if (max_quantity && max_quantity < min_quantity) {
      return res.status(400).json({ error: 'max_quantity must be greater than or equal to min_quantity' });
    }

    const tier = await priceTiersRepo.create({
      label_template_id,
      min_quantity,
      max_quantity,
      unit_price,
      total_price,
      note
    });

    res.status(201).json(tier);
  } catch (error) {
    console.error('Create price tier error:', error);
    res.status(500).json({ error: 'Failed to create price tier' });
  }
}

// Update price tier
async function updatePriceTier(req, res) {
  try {
    const { id } = req.params;
    const { min_quantity, max_quantity, unit_price, total_price, note } = req.body;

    const existing = await priceTiersRepo.getById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Price tier not found' });
    }

    if (min_quantity !== undefined && min_quantity <= 0) {
      return res.status(400).json({ error: 'min_quantity must be greater than 0' });
    }

    if (max_quantity && min_quantity && max_quantity < min_quantity) {
      return res.status(400).json({ error: 'max_quantity must be greater than or equal to min_quantity' });
    }

    const tier = await priceTiersRepo.update(id, {
      min_quantity: min_quantity !== undefined ? min_quantity : existing.min_quantity,
      max_quantity: max_quantity !== undefined ? max_quantity : existing.max_quantity,
      unit_price: unit_price !== undefined ? unit_price : existing.unit_price,
      total_price: total_price !== undefined ? total_price : existing.total_price,
      note: note !== undefined ? note : existing.note
    });

    res.json(tier);
  } catch (error) {
    console.error('Update price tier error:', error);
    res.status(500).json({ error: 'Failed to update price tier' });
  }
}

// Delete price tier
async function deletePriceTier(req, res) {
  try {
    const { id } = req.params;

    const existing = await priceTiersRepo.getById(id);
    if (!existing) {
      return res.status(404).json({ error: 'Price tier not found' });
    }

    await priceTiersRepo.remove(id);
    res.json({ ok: true });
  } catch (error) {
    console.error('Delete price tier error:', error);
    res.status(500).json({ error: 'Failed to delete price tier' });
  }
}

module.exports = {
  getPriceTiersByTemplate,
  getPriceTier,
  findPrice,
  createPriceTier,
  updatePriceTier,
  deletePriceTier
};
