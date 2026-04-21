const pricingFixedPricesRepo = require('../repositories/pricing-fixed-prices.repository');

async function list(req, res) {
  try {
    const { product_id, material_id } = req.query;
    const prices = await pricingFixedPricesRepo.findAll({ product_id, material_id });
    res.json(prices);
  } catch (err) {
    console.error('List fixed prices error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const price = await pricingFixedPricesRepo.findById(req.params.id);
    if (!price) {
      return res.status(404).json({ error: 'Fixed price not found' });
    }
    res.json(price);
  } catch (err) {
    console.error('Get fixed price error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function lookup(req, res) {
  try {
    const { product_id, material_id, width_cm, height_cm, quantity } = req.query;

    if (!product_id || !material_id || !width_cm || !height_cm) {
      return res.status(400).json({ error: 'product_id, material_id, width_cm, height_cm are required' });
    }

    const price = await pricingFixedPricesRepo.findBySpec(
      product_id,
      material_id,
      parseFloat(width_cm),
      parseFloat(height_cm),
      parseInt(quantity) || 1
    );

    if (!price) {
      return res.status(404).json({ error: 'No fixed price found for this specification' });
    }

    res.json(price);
  } catch (err) {
    console.error('Lookup fixed price error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { product_id, material_id, width_cm, height_cm, quantity, final_price, note } = req.body;

    if (!product_id || !material_id || !width_cm || !height_cm || !final_price) {
      return res.status(400).json({ error: 'product_id, material_id, width_cm, height_cm, final_price are required' });
    }

    const price = await pricingFixedPricesRepo.create({
      product_id,
      material_id,
      width_cm,
      height_cm,
      quantity: quantity || 1,
      final_price,
      note,
      created_by: req.user.id
    });

    res.status(201).json(price);
  } catch (err) {
    console.error('Create fixed price error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { final_price, note } = req.body;

    const price = await pricingFixedPricesRepo.update(req.params.id, {
      final_price,
      note
    });

    if (!price) {
      return res.status(404).json({ error: 'Fixed price not found' });
    }

    res.json(price);
  } catch (err) {
    console.error('Update fixed price error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await pricingFixedPricesRepo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete fixed price error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  list,
  getOne,
  lookup,
  create,
  update,
  remove
};
