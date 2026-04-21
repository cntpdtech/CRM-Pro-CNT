const customersRepo = require('../repositories/customers.repository');

async function list(req, res) {
  try {
    const customers = await customersRepo.getAll();
    res.json(customers);
  } catch (err) {
    console.error('List customers error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const customer = await customersRepo.getById(req.params.id);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }
    res.json(customer);
  } catch (err) {
    console.error('Get customer error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { name, code, note } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Customer name is required' });
    }

    const customer = await customersRepo.create({ name, code, note });
    res.status(201).json(customer);
  } catch (err) {
    console.error('Create customer error:', err);
    if (err.code === '23505') { // Unique violation
      return res.status(400).json({ error: 'Customer code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { id } = req.params;
    const { name, code, note } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'Customer name is required' });
    }

    const customer = await customersRepo.update(id, { name, code, note });

    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    res.json(customer);
  } catch (err) {
    console.error('Update customer error:', err);
    if (err.code === '23505') {
      return res.status(400).json({ error: 'Customer code already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    const { id } = req.params;
    await customersRepo.remove(id);
    res.json({ ok: true });
  } catch (err) {
    // Business rule validation - not a system error
    if (err.code === 'CUSTOMER_HAS_ORDERS') {
      return res.status(409).json({ error: err.message });
    }

    // Actual system errors
    console.error('Delete customer error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove
};
