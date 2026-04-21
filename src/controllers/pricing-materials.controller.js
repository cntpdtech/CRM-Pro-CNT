const pricingMaterialsRepo = require('../repositories/pricing-materials.repository');

async function list(req, res) {
  try {
    const { category, active } = req.query;
    const materials = await pricingMaterialsRepo.findAll({ category, active });
    res.json(materials);
  } catch (err) {
    console.error('List pricing materials error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const material = await pricingMaterialsRepo.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }
    res.json(material);
  } catch (err) {
    console.error('Get pricing material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { name, unit_type, roll_widths, price_per_m2, off_width_surcharge_pct, category, description } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const material = await pricingMaterialsRepo.create({
      name,
      unit_type,
      roll_widths,
      price_per_m2,
      off_width_surcharge_pct,
      category,
      description
    });

    res.status(201).json(material);
  } catch (err) {
    console.error('Create pricing material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { name, unit_type, roll_widths, price_per_m2, off_width_surcharge_pct, category, description, active } = req.body;

    const material = await pricingMaterialsRepo.update(req.params.id, {
      name,
      unit_type,
      roll_widths,
      price_per_m2,
      off_width_surcharge_pct,
      category,
      description,
      active
    });

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    res.json(material);
  } catch (err) {
    console.error('Update pricing material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await pricingMaterialsRepo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete pricing material error:', err);
    res.status(400).json({ error: err.message });
  }
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove
};
