const printingServicesRepo = require('../repositories/printing-services.repository');
const processingServicesRepo = require('../repositories/processing-services.repository');
const productRecipesRepo = require('../repositories/product-recipes.repository');

// ===== PRINTING SERVICES =====

async function getAllPrintingServices(req, res) {
  try {
    const services = await printingServicesRepo.findAll();
    res.json(services);
  } catch (err) {
    console.error('Get printing services error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getPrintingServiceById(req, res) {
  try {
    const { id } = req.params;
    const service = await printingServicesRepo.findById(id);

    if (!service) {
      return res.status(404).json({ error: 'Printing service not found' });
    }

    res.json(service);
  } catch (err) {
    console.error('Get printing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function createPrintingService(req, res) {
  try {
    const { name, category, description, base_price_per_m2, retail_margin_pct } = req.body;

    if (!name || !base_price_per_m2) {
      return res.status(400).json({ error: 'name and base_price_per_m2 are required' });
    }

    const service = await printingServicesRepo.create({
      name,
      category,
      description,
      base_price_per_m2: parseFloat(base_price_per_m2),
      retail_margin_pct: retail_margin_pct ? parseFloat(retail_margin_pct) : 30
    });

    res.status(201).json(service);
  } catch (err) {
    console.error('Create printing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updatePrintingService(req, res) {
  try {
    const { id } = req.params;
    const { name, category, description, base_price_per_m2, retail_margin_pct, active } = req.body;

    const service = await printingServicesRepo.update(id, {
      name,
      category,
      description,
      base_price_per_m2: base_price_per_m2 ? parseFloat(base_price_per_m2) : undefined,
      retail_margin_pct: retail_margin_pct ? parseFloat(retail_margin_pct) : undefined,
      active
    });

    if (!service) {
      return res.status(404).json({ error: 'Printing service not found' });
    }

    res.json(service);
  } catch (err) {
    console.error('Update printing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function deletePrintingService(req, res) {
  try {
    const { id } = req.params;
    await printingServicesRepo.remove(id);
    res.json({ message: 'Printing service deleted successfully' });
  } catch (err) {
    console.error('Delete printing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// ===== PROCESSING SERVICES =====

async function getAllProcessingServices(req, res) {
  try {
    const services = await processingServicesRepo.findAll();
    res.json(services);
  } catch (err) {
    console.error('Get processing services error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getProcessingServiceById(req, res) {
  try {
    const { id } = req.params;
    const service = await processingServicesRepo.findById(id);

    if (!service) {
      return res.status(404).json({ error: 'Processing service not found' });
    }

    res.json(service);
  } catch (err) {
    console.error('Get processing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function createProcessingService(req, res) {
  try {
    const {
      name,
      category,
      description,
      price_type,
      base_price_per_m2,
      base_fixed_price,
      retail_margin_pct
    } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const service = await processingServicesRepo.create({
      name,
      category,
      description,
      price_type: price_type || 'per_m2',
      base_price_per_m2: base_price_per_m2 ? parseFloat(base_price_per_m2) : 0,
      base_fixed_price: base_fixed_price ? parseFloat(base_fixed_price) : 0,
      retail_margin_pct: retail_margin_pct ? parseFloat(retail_margin_pct) : 30
    });

    res.status(201).json(service);
  } catch (err) {
    console.error('Create processing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateProcessingService(req, res) {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      description,
      price_type,
      base_price_per_m2,
      base_fixed_price,
      retail_margin_pct,
      active
    } = req.body;

    const service = await processingServicesRepo.update(id, {
      name,
      category,
      description,
      price_type,
      base_price_per_m2: base_price_per_m2 ? parseFloat(base_price_per_m2) : undefined,
      base_fixed_price: base_fixed_price ? parseFloat(base_fixed_price) : undefined,
      retail_margin_pct: retail_margin_pct ? parseFloat(retail_margin_pct) : undefined,
      active
    });

    if (!service) {
      return res.status(404).json({ error: 'Processing service not found' });
    }

    res.json(service);
  } catch (err) {
    console.error('Update processing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function deleteProcessingService(req, res) {
  try {
    const { id } = req.params;
    await processingServicesRepo.remove(id);
    res.json({ message: 'Processing service deleted successfully' });
  } catch (err) {
    console.error('Delete processing service error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// ===== PRODUCT RECIPES =====

async function getAllRecipes(req, res) {
  try {
    const recipes = await productRecipesRepo.findAll();
    res.json(recipes);
  } catch (err) {
    console.error('Get recipes error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getRecipeById(req, res) {
  try {
    const { id } = req.params;
    const recipe = await productRecipesRepo.findByIdWithItems(id);

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (err) {
    console.error('Get recipe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function createRecipe(req, res) {
  try {
    const { name, description, category, menu_size } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const recipe = await productRecipesRepo.create({
      name,
      description,
      category,
      menu_size
    });

    res.status(201).json(recipe);
  } catch (err) {
    console.error('Create recipe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function updateRecipe(req, res) {
  try {
    const { id } = req.params;
    const { name, description, category, menu_size, active } = req.body;

    const recipe = await productRecipesRepo.update(id, {
      name,
      description,
      category,
      menu_size,
      active
    });

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (err) {
    console.error('Update recipe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function deleteRecipe(req, res) {
  try {
    const { id } = req.params;
    await productRecipesRepo.remove(id);
    res.json({ message: 'Recipe deleted successfully' });
  } catch (err) {
    console.error('Delete recipe error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Recipe Items
async function addRecipeItem(req, res) {
  try {
    const { id } = req.params;
    const {
      item_type,
      printing_service_id,
      processing_service_id,
      material_id,
      quantity,
      order_index,
      notes
    } = req.body;

    if (!item_type) {
      return res.status(400).json({ error: 'item_type is required' });
    }

    const item = await productRecipesRepo.addItem(id, {
      item_type,
      printing_service_id,
      processing_service_id,
      material_id,
      quantity: quantity ? parseFloat(quantity) : 1,
      order_index: order_index ? parseInt(order_index) : 0,
      notes
    });

    res.status(201).json(item);
  } catch (err) {
    console.error('Add recipe item error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function deleteRecipeItem(req, res) {
  try {
    const { itemId } = req.params;
    await productRecipesRepo.removeItem(itemId);
    res.json({ message: 'Recipe item deleted successfully' });
  } catch (err) {
    console.error('Delete recipe item error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// Calculate price
async function calculateRecipePrice(req, res) {
  try {
    const { id } = req.params;
    const { width_m, height_m } = req.body;

    if (!width_m || !height_m) {
      return res.status(400).json({ error: 'width_m and height_m are required' });
    }

    const result = await productRecipesRepo.calculatePrice(
      id,
      parseFloat(width_m),
      parseFloat(height_m)
    );

    res.json(result);
  } catch (err) {
    console.error('Calculate recipe price error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
}

module.exports = {
  getAllPrintingServices,
  getPrintingServiceById,
  createPrintingService,
  updatePrintingService,
  deletePrintingService,
  getAllProcessingServices,
  getProcessingServiceById,
  createProcessingService,
  updateProcessingService,
  deleteProcessingService,
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
  addRecipeItem,
  deleteRecipeItem,
  calculateRecipePrice
};
