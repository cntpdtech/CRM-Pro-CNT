const laserMaterialsRepo = require('../repositories/laser-materials.repository');

/**
 * Get all laser materials
 */
async function getAllMaterials(req, res) {
  try {
    const materials = await laserMaterialsRepo.findAll();
    res.json(materials);
  } catch (err) {
    console.error('Get laser materials error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get laser material by ID
 */
async function getMaterialById(req, res) {
  try {
    const { id } = req.params;
    const material = await laserMaterialsRepo.findById(id);

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    res.json(material);
  } catch (err) {
    console.error('Get laser material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Create new laser material
 */
async function createMaterial(req, res) {
  try {
    const {
      name,
      category,
      sheet_width_cm,
      sheet_height_cm,
      purchase_price,
      cutting_price_per_m2,
      profit_margin_pct
    } = req.body;

    if (!name || !sheet_width_cm || !sheet_height_cm || !purchase_price) {
      return res.status(400).json({ error: 'name, sheet_width_cm, sheet_height_cm, purchase_price are required' });
    }

    const material = await laserMaterialsRepo.create({
      name,
      category,
      sheet_width_cm: parseFloat(sheet_width_cm),
      sheet_height_cm: parseFloat(sheet_height_cm),
      purchase_price: parseFloat(purchase_price),
      cutting_price_per_m2: cutting_price_per_m2 ? parseFloat(cutting_price_per_m2) : 80000,
      profit_margin_pct: profit_margin_pct ? parseFloat(profit_margin_pct) : 65
    });

    res.status(201).json(material);
  } catch (err) {
    console.error('Create laser material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Update laser material
 */
async function updateMaterial(req, res) {
  try {
    const { id } = req.params;
    const {
      name,
      category,
      sheet_width_cm,
      sheet_height_cm,
      purchase_price,
      cutting_price_per_m2,
      profit_margin_pct,
      fixed_small_price,
      active
    } = req.body;

    const material = await laserMaterialsRepo.update(id, {
      name,
      category,
      sheet_width_cm: sheet_width_cm ? parseFloat(sheet_width_cm) : undefined,
      sheet_height_cm: sheet_height_cm ? parseFloat(sheet_height_cm) : undefined,
      purchase_price: purchase_price ? parseFloat(purchase_price) : undefined,
      cutting_price_per_m2: cutting_price_per_m2 ? parseFloat(cutting_price_per_m2) : undefined,
      profit_margin_pct: profit_margin_pct ? parseFloat(profit_margin_pct) : undefined,
      fixed_small_price: fixed_small_price !== undefined ? parseFloat(fixed_small_price) : undefined,
      active
    });

    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    res.json(material);
  } catch (err) {
    console.error('Update laser material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Delete laser material
 */
async function deleteMaterial(req, res) {
  try {
    const { id } = req.params;
    await laserMaterialsRepo.remove(id);
    res.json({ message: 'Material deleted successfully' });
  } catch (err) {
    console.error('Delete laser material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Calculate laser cutting price
 */
async function calculatePrice(req, res) {
  try {
    const { material_id, area_m2 } = req.body;

    if (!material_id || !area_m2) {
      return res.status(400).json({ error: 'material_id and area_m2 are required' });
    }

    const material = await laserMaterialsRepo.findById(material_id);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const areaM2 = parseFloat(area_m2);

    // Calculate costs
    const materialCost = parseFloat(material.price_per_m2) * areaM2;
    const cuttingCost = parseFloat(material.cutting_price_per_m2) * areaM2;
    const totalCost = materialCost + cuttingCost;
    const sellingPrice = parseFloat(material.selling_price_per_m2) * areaM2;

    const result = {
      material: {
        id: material.id,
        name: material.name,
        category: material.category,
        sheet_size: `${material.sheet_width_cm} × ${material.sheet_height_cm} cm`,
        sheet_area_m2: parseFloat(material.sheet_area_m2)
      },
      input: {
        area_m2: areaM2
      },
      pricing: {
        purchase_price: parseFloat(material.purchase_price),
        sheet_price: parseFloat(material.sheet_price),
        price_per_m2: parseFloat(material.price_per_m2),
        cutting_price_per_m2: parseFloat(material.cutting_price_per_m2),
        cost_per_m2: parseFloat(material.cost_per_m2),
        selling_price_per_m2: parseFloat(material.selling_price_per_m2)
      },
      breakdown: {
        material_cost: parseFloat(materialCost.toFixed(2)),
        cutting_cost: parseFloat(cuttingCost.toFixed(2)),
        total_cost: parseFloat(totalCost.toFixed(2)),
        profit_margin_pct: parseFloat(material.profit_margin_pct),
        profit_amount: parseFloat((sellingPrice - totalCost).toFixed(2)),
        selling_price: parseFloat(sellingPrice.toFixed(2))
      },
      summary: {
        cutting_only_price: parseFloat(cuttingCost.toFixed(2)),
        customer_price: parseFloat(sellingPrice.toFixed(2))
      }
    };

    res.json(result);
  } catch (err) {
    console.error('Calculate laser price error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// ===== NEW FUNCTIONS FOR PRODUCTION OPTIONS =====

/**
 * Get all production options
 */
async function getAllProductionOptions(req, res) {
  try {
    const options = await laserMaterialsRepo.findAllProductionOptions();
    res.json(options);
  } catch (err) {
    console.error('Get production options error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Get production options by type
 */
async function getProductionOptionsByType(req, res) {
  try {
    const { type } = req.params;
    const options = await laserMaterialsRepo.findProductionOptionsByType(type);
    res.json(options);
  } catch (err) {
    console.error('Get production options by type error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Calculate detailed laser price with production options
 */
async function calculateDetailedPrice(req, res) {
  try {
    const {
      material_id,
      width_cm,
      height_cm,
      sides = 1,
      lamination = false,
      cutting_type = 'Cắt laser',
      surface_treatment = false
    } = req.body;

    if (!material_id || !width_cm || !height_cm) {
      return res.status(400).json({
        error: 'material_id, width_cm, and height_cm are required'
      });
    }

    const options = {
      sides: parseInt(sides),
      lamination: Boolean(lamination),
      cutting_type,
      surface_treatment: Boolean(surface_treatment)
    };

    const result = await laserMaterialsRepo.calculateDetailedPrice(
      material_id,
      parseFloat(width_cm),
      parseFloat(height_cm),
      options
    );

    res.json(result);
  } catch (err) {
    console.error('Calculate detailed laser price error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
}

/**
 * Get price calculation history
 */
async function getPriceHistory(req, res) {
  try {
    const { limit = 50 } = req.query;
    const history = await laserMaterialsRepo.getPriceHistory(parseInt(limit));
    res.json(history);
  } catch (err) {
    console.error('Get price history error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

/**
 * Quick calculation from menu (common formulas)
 */
async function quickCalculate(req, res) {
  try {
    const { formula_id, material_id, width_cm, height_cm } = req.body;

    if (!formula_id || !material_id || !width_cm || !height_cm) {
      return res.status(400).json({
        error: 'formula_id, material_id, width_cm, and height_cm are required'
      });
    }

    // Common formulas mapping
    const formulas = {
      'standard_1side': { sides: 1, lamination: false, cutting_type: 'Cắt laser', surface_treatment: false },
      'standard_2side': { sides: 2, lamination: false, cutting_type: 'Cắt laser', surface_treatment: false },
      'lamination_1side': { sides: 1, lamination: true, cutting_type: 'Cắt laser', surface_treatment: false },
      'lamination_2side': { sides: 2, lamination: true, cutting_type: 'Cắt laser', surface_treatment: false },
      'cnc_cut': { sides: 1, lamination: false, cutting_type: 'Cắt CNC', surface_treatment: false },
      'surface_treated': { sides: 1, lamination: false, cutting_type: 'Cắt laser', surface_treatment: true }
    };

    const formula = formulas[formula_id];
    if (!formula) {
      return res.status(400).json({ error: 'Invalid formula_id' });
    }

    const result = await laserMaterialsRepo.calculateDetailedPrice(
      material_id,
      parseFloat(width_cm),
      parseFloat(height_cm),
      formula
    );

    res.json({
      ...result,
      formula: formula_id,
      formula_name: getFormulaName(formula_id)
    });
  } catch (err) {
    console.error('Quick calculate error:', err);
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
}

function getFormulaName(formulaId) {
  const names = {
    'standard_1side': 'Cắt laser 1 mặt',
    'standard_2side': 'Cắt laser 2 mặt',
    'lamination_1side': 'Cắt laser 1 mặt + Cán màng',
    'lamination_2side': 'Cắt laser 2 mặt + Cán màng',
    'cnc_cut': 'Cắt CNC',
    'surface_treated': 'Cắt laser + Xử lý bề mặt'
  };
  return names[formulaId] || formulaId;
}

module.exports = {
  getAllMaterials,
  getMaterialById,
  createMaterial,
  updateMaterial,
  deleteMaterial,
  calculatePrice,
  getAllProductionOptions,
  getProductionOptionsByType,
  calculateDetailedPrice,
  getPriceHistory,
  quickCalculate
};
