const pricingRecipesRepo = require('../repositories/pricing-recipes.repository');

async function list(req, res) {
  try {
    const { product_id, active } = req.query;
    const recipes = await pricingRecipesRepo.findAll({ product_id, active });
    res.json(recipes);
  } catch (err) {
    console.error('List pricing recipes error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const recipe = await pricingRecipesRepo.findWithSteps(req.params.id);
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }
    res.json(recipe);
  } catch (err) {
    console.error('Get pricing recipe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { product_id, name, description, profit_margin_pct, min_area_m2, fixed_price_under_min } = req.body;

    if (!product_id || !name) {
      return res.status(400).json({ error: 'product_id and name are required' });
    }

    const recipe = await pricingRecipesRepo.create({
      product_id,
      name,
      description,
      profit_margin_pct,
      min_area_m2,
      fixed_price_under_min
    });

    res.status(201).json(recipe);
  } catch (err) {
    console.error('Create pricing recipe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { name, description, profit_margin_pct, min_area_m2, fixed_price_under_min, active } = req.body;

    const recipe = await pricingRecipesRepo.update(req.params.id, {
      name,
      description,
      profit_margin_pct,
      min_area_m2,
      fixed_price_under_min,
      active
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (err) {
    console.error('Update pricing recipe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await pricingRecipesRepo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete pricing recipe error:', err);
    res.status(400).json({ error: err.message });
  }
}

// Recipe Steps
async function getSteps(req, res) {
  try {
    const steps = await pricingRecipesRepo.getSteps(req.params.id);
    res.json(steps);
  } catch (err) {
    console.error('Get recipe steps error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function addStep(req, res) {
  try {
    const { step_order, step_type, material_id, service_id, quantity_multiplier, note } = req.body;

    if (!step_type || (step_type !== 'material' && step_type !== 'service')) {
      return res.status(400).json({ error: 'step_type must be "material" or "service"' });
    }

    if (step_type === 'material' && !material_id) {
      return res.status(400).json({ error: 'material_id is required for material steps' });
    }

    if (step_type === 'service' && !service_id) {
      return res.status(400).json({ error: 'service_id is required for service steps' });
    }

    const step = await pricingRecipesRepo.addStep({
      recipe_id: req.params.id,
      step_order,
      step_type,
      material_id,
      service_id,
      quantity_multiplier,
      note
    });

    res.status(201).json(step);
  } catch (err) {
    console.error('Add recipe step error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateStep(req, res) {
  try {
    const { step_order, quantity_multiplier, note } = req.body;

    const step = await pricingRecipesRepo.updateStep(req.params.stepId, {
      step_order,
      quantity_multiplier,
      note
    });

    if (!step) {
      return res.status(404).json({ error: 'Step not found' });
    }

    res.json(step);
  } catch (err) {
    console.error('Update recipe step error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function removeStep(req, res) {
  try {
    await pricingRecipesRepo.removeStep(req.params.stepId);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete recipe step error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  getSteps,
  addStep,
  updateStep,
  removeStep
};
