const pricingServicesRepo = require('../repositories/pricing-services.repository');

async function list(req, res) {
  try {
    const { category, active } = req.query;
    const services = await pricingServicesRepo.findAll({ category, active });
    res.json(services);
  } catch (err) {
    console.error('List pricing services error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const service = await pricingServicesRepo.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }
    res.json(service);
  } catch (err) {
    console.error('Get pricing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { name, description, category, price_per_m2, min_charge } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const service = await pricingServicesRepo.create({
      name,
      description,
      category,
      price_per_m2,
      min_charge
    });

    res.status(201).json(service);
  } catch (err) {
    console.error('Create pricing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { name, description, category, price_per_m2, min_charge, active } = req.body;

    const service = await pricingServicesRepo.update(req.params.id, {
      name,
      description,
      category,
      price_per_m2,
      min_charge,
      active
    });

    if (!service) {
      return res.status(404).json({ error: 'Service not found' });
    }

    res.json(service);
  } catch (err) {
    console.error('Update pricing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await pricingServicesRepo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete pricing service error:', err);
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
