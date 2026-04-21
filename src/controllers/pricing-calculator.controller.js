const pricingMaterialsRepo = require('../repositories/pricing-materials.repository');

/**
 * Calculate pricing for a print job
 * @param {Object} params
 * @param {number} params.material_id - Material ID
 * @param {number} params.width_cm - Product width in cm
 * @param {number} params.height_cm - Product height in cm
 * @param {number} params.quantity - Quantity
 * @returns {Object} Pricing breakdown
 */
async function calculate(req, res) {
  try {
    const { material_id, width_cm, height_cm, quantity } = req.body;

    if (!material_id || !width_cm || !height_cm) {
      return res.status(400).json({ error: 'material_id, width_cm, height_cm are required' });
    }

    const material = await pricingMaterialsRepo.findById(material_id);
    if (!material) {
      return res.status(404).json({ error: 'Material not found' });
    }

    const width = parseFloat(width_cm);
    const height = parseFloat(height_cm);
    const qty = parseInt(quantity) || 1;

    // Parse roll widths from JSONB
    const rollWidths = Array.isArray(material.roll_widths)
      ? material.roll_widths
      : JSON.parse(material.roll_widths || '[]');

    if (rollWidths.length === 0) {
      return res.status(400).json({ error: 'Material has no roll widths configured' });
    }

    // Calculate usable width for each roll (physical width - 10cm)
    const usableWidths = rollWidths.map(w => ({
      physical: w,
      usable: w - 10
    }));

    // Find smallest suitable roll
    const suitableRolls = usableWidths.filter(r => r.usable >= width);

    if (suitableRolls.length === 0) {
      return res.status(400).json({
        error: 'Product width exceeds all available roll widths',
        max_usable_width: Math.max(...usableWidths.map(r => r.usable))
      });
    }

    const selectedRoll = suitableRolls.reduce((min, curr) =>
      curr.physical < min.physical ? curr : min
    );

    // Determine if đủ khổ or lỡ khổ
    // Đủ khổ: product width uses >= 80% of usable width
    const widthUtilization = (width / selectedRoll.usable) * 100;
    const isDuKho = widthUtilization >= 80;

    // Calculate area in m²
    const areaM2 = (width * height * qty) / 10000;

    // Base cost
    const baseCost = areaM2 * parseFloat(material.price_per_m2);

    // Apply surcharge if lỡ khổ
    const surchargePercent = isDuKho ? 0 : parseFloat(material.off_width_surcharge_pct);
    const surchargeAmount = baseCost * (surchargePercent / 100);
    const totalCost = baseCost + surchargeAmount;

    const result = {
      material: {
        id: material.id,
        name: material.name,
        price_per_m2: parseFloat(material.price_per_m2),
        off_width_surcharge_pct: parseFloat(material.off_width_surcharge_pct)
      },
      dimensions: {
        width_cm: width,
        height_cm: height,
        quantity: qty,
        area_m2: parseFloat(areaM2.toFixed(4))
      },
      roll: {
        physical_width_cm: selectedRoll.physical,
        usable_width_cm: selectedRoll.usable,
        width_utilization_pct: parseFloat(widthUtilization.toFixed(2)),
        is_du_kho: isDuKho
      },
      cost_breakdown: {
        base_cost: parseFloat(baseCost.toFixed(2)),
        surcharge_pct: surchargePercent,
        surcharge_amount: parseFloat(surchargeAmount.toFixed(2)),
        total_cost: parseFloat(totalCost.toFixed(2))
      },
      suggested_price: Math.ceil(totalCost / 1000) * 1000 // Round up to nearest 1000
    };

    res.json(result);
  } catch (err) {
    console.error('Calculate pricing error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  calculate
};
