const pricingRecipesRepo = require('../repositories/pricing-recipes.repository');

/**
 * Calculate pricing using BOM recipe
 * @param {Object} params
 * @param {number} params.recipe_id - Recipe ID
 * @param {number} params.width_cm - Product width in cm
 * @param {number} params.height_cm - Product height in cm
 * @param {number} params.quantity - Quantity
 * @returns {Object} Pricing breakdown with all steps
 */
async function calculateBOM(req, res) {
  try {
    const { recipe_id, width_cm, height_cm, quantity } = req.body;

    if (!recipe_id || !width_cm || !height_cm) {
      return res.status(400).json({ error: 'recipe_id, width_cm, height_cm are required' });
    }

    const recipe = await pricingRecipesRepo.findWithSteps(recipe_id);
    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    const width = parseFloat(width_cm);
    const height = parseFloat(height_cm);
    const qty = parseInt(quantity) || 1;
    const areaM2 = (width * height) / 10000;

    // Check if under minimum area
    const useFixedPrice = areaM2 < parseFloat(recipe.min_area_m2);

    if (useFixedPrice && recipe.fixed_price_under_min) {
      return res.json({
        recipe: {
          id: recipe.id,
          name: recipe.name,
          product_name: recipe.product_name
        },
        dimensions: {
          width_cm: width,
          height_cm: height,
          quantity: qty,
          area_m2: parseFloat(areaM2.toFixed(4))
        },
        pricing_mode: 'fixed',
        fixed_price: parseFloat(recipe.fixed_price_under_min),
        total_price: parseFloat(recipe.fixed_price_under_min) * qty,
        note: `Diện tích < ${recipe.min_area_m2}m² - Áp dụng giá cố định`
      });
    }

    // Calculate step by step
    const stepCosts = [];
    let totalCost = 0;

    for (const step of recipe.steps) {
      let stepCost = 0;
      let stepPrice = 0;
      let stepNote = '';

      if (step.step_type === 'material') {
        const material = {
          id: step.material_id,
          name: step.material_name,
          type: step.material_type
        };

        if (step.material_type === 'roll') {
          // Roll material - use price_per_m2
          stepPrice = parseFloat(step.price_per_m2 || 0);
          stepCost = areaM2 * stepPrice * parseFloat(step.quantity_multiplier);
          stepNote = `${areaM2.toFixed(4)}m² × ${stepPrice.toLocaleString('vi-VN')}đ/m² × ${step.quantity_multiplier}`;
        } else if (step.material_type === 'sheet') {
          // Sheet material - use calculated price_per_m2
          stepPrice = parseFloat(step.price_per_m2_calculated || 0);
          stepCost = areaM2 * stepPrice * parseFloat(step.quantity_multiplier);
          stepNote = `${areaM2.toFixed(4)}m² × ${stepPrice.toLocaleString('vi-VN')}đ/m² × ${step.quantity_multiplier}`;
        }

        stepCosts.push({
          step_order: step.step_order,
          step_type: 'material',
          name: material.name,
          material_type: step.material_type,
          price_per_m2: stepPrice,
          quantity_multiplier: parseFloat(step.quantity_multiplier),
          cost: parseFloat(stepCost.toFixed(2)),
          note: stepNote
        });

      } else if (step.step_type === 'service') {
        const service = {
          id: step.service_id,
          name: step.service_name,
          price_per_m2: parseFloat(step.service_price_per_m2 || 0),
          min_charge: parseFloat(step.service_min_charge || 0)
        };

        // Calculate service cost
        const serviceCostPerUnit = areaM2 * service.price_per_m2;
        const minCharge = service.min_charge;
        const actualCost = Math.max(serviceCostPerUnit, minCharge);
        stepCost = actualCost * parseFloat(step.quantity_multiplier);

        stepNote = serviceCostPerUnit < minCharge
          ? `Phí tối thiểu ${minCharge.toLocaleString('vi-VN')}đ × ${step.quantity_multiplier}`
          : `${areaM2.toFixed(4)}m² × ${service.price_per_m2.toLocaleString('vi-VN')}đ/m² × ${step.quantity_multiplier}`;

        stepCosts.push({
          step_order: step.step_order,
          step_type: 'service',
          name: service.name,
          price_per_m2: service.price_per_m2,
          min_charge: service.min_charge,
          quantity_multiplier: parseFloat(step.quantity_multiplier),
          cost: parseFloat(stepCost.toFixed(2)),
          note: stepNote
        });
      }

      totalCost += stepCost;
    }

    // Apply profit margin
    const profitMarginPct = parseFloat(recipe.profit_margin_pct);
    const profitAmount = totalCost * (profitMarginPct / 100);
    const finalPrice = totalCost + profitAmount;

    // Suggested price (rounded)
    const suggestedPrice = Math.ceil(finalPrice / 1000) * 1000;

    const result = {
      recipe: {
        id: recipe.id,
        name: recipe.name,
        product_name: recipe.product_name,
        profit_margin_pct: profitMarginPct
      },
      dimensions: {
        width_cm: width,
        height_cm: height,
        quantity: qty,
        area_m2: parseFloat(areaM2.toFixed(4))
      },
      pricing_mode: 'calculated',
      steps: stepCosts,
      cost_breakdown: {
        material_service_cost: parseFloat(totalCost.toFixed(2)),
        profit_margin_pct: profitMarginPct,
        profit_amount: parseFloat(profitAmount.toFixed(2)),
        total_before_quantity: parseFloat(finalPrice.toFixed(2)),
        quantity: qty,
        total_price: parseFloat((finalPrice * qty).toFixed(2))
      },
      suggested_price_per_unit: suggestedPrice,
      suggested_total: suggestedPrice * qty
    };

    res.json(result);
  } catch (err) {
    console.error('Calculate BOM pricing error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  calculateBOM
};
