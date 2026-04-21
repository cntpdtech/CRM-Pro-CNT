const db = require('../config/db');

/**
 * Laser Materials Repository
 * Manages laser/CNC cutting materials with auto-calculated pricing
 */

async function findAll() {
  const result = await db.query(
    `SELECT id, name, category, sheet_width_cm, sheet_height_cm, sheet_area_m2,
            purchase_price, sheet_price, price_per_m2, cutting_price_per_m2,
            cost_per_m2, dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
            fixed_small_price, active, created_at, updated_at
     FROM laser_materials
     ORDER BY category, name`
  );
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT id, name, category, sheet_width_cm, sheet_height_cm, sheet_area_m2,
            purchase_price, sheet_price, price_per_m2, cutting_price_per_m2,
            cost_per_m2, dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
            fixed_small_price, active, created_at, updated_at
     FROM laser_materials
     WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findByCategory(category) {
  const result = await db.query(
    `SELECT id, name, category, sheet_width_cm, sheet_height_cm, sheet_area_m2,
            purchase_price, sheet_price, price_per_m2, cutting_price_per_m2,
            cost_per_m2, dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
            fixed_small_price, active
     FROM laser_materials
     WHERE category = $1 AND active = TRUE
     ORDER BY name`,
    [category]
  );
  return result.rows;
}

async function create(data) {
  const {
    name,
    category,
    sheet_width_cm,
    sheet_height_cm,
    purchase_price,
    cutting_price_per_m2,
    retail_margin_pct
  } = data;

  const result = await db.query(
    `INSERT INTO laser_materials
     (name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, retail_margin_pct)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING id, name, category, sheet_width_cm, sheet_height_cm, sheet_area_m2,
               purchase_price, sheet_price, price_per_m2, cutting_price_per_m2,
               cost_per_m2, dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
               fixed_small_price, active`,
    [name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2 || 80000, retail_margin_pct || 30]
  );

  return result.rows[0];
}

async function update(id, data) {
  const {
    name,
    category,
    sheet_width_cm,
    sheet_height_cm,
    purchase_price,
    cutting_price_per_m2,
    retail_margin_pct,
    fixed_small_price,
    active
  } = data;

  const result = await db.query(
    `UPDATE laser_materials
     SET name = COALESCE($1, name),
         category = COALESCE($2, category),
         sheet_width_cm = COALESCE($3, sheet_width_cm),
         sheet_height_cm = COALESCE($4, sheet_height_cm),
         purchase_price = COALESCE($5, purchase_price),
         cutting_price_per_m2 = COALESCE($6, cutting_price_per_m2),
         retail_margin_pct = COALESCE($7, retail_margin_pct),
         fixed_small_price = COALESCE($8, fixed_small_price),
         active = COALESCE($9, active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $10
     RETURNING id, name, category, sheet_width_cm, sheet_height_cm, sheet_area_m2,
               purchase_price, sheet_price, price_per_m2, cutting_price_per_m2,
               cost_per_m2, dealer_price_per_m2, retail_margin_pct, retail_price_per_m2,
               fixed_small_price, active`,
    [name, category, sheet_width_cm, sheet_height_cm, purchase_price, cutting_price_per_m2, retail_margin_pct, fixed_small_price, active, id]
  );

  return result.rows[0];
}

async function remove(id) {
  await db.query('DELETE FROM laser_materials WHERE id = $1', [id]);
}

// ===== NEW METHODS FOR PRODUCTION OPTIONS =====

async function findAllProductionOptions() {
  const result = await db.query(
    `SELECT id, name, type, multiplier, fixed_price, description
     FROM laser_production_options
     ORDER BY type, name`
  );
  return result.rows;
}

async function findProductionOptionsByType(type) {
  const result = await db.query(
    `SELECT id, name, type, multiplier, fixed_price, description
     FROM laser_production_options
     WHERE type = $1
     ORDER BY name`,
    [type]
  );
  return result.rows;
}

async function calculateDetailedPrice(materialId, widthCm, heightCm, options = {}) {
  // Lấy thông tin vật liệu
  const material = await findById(materialId);
  if (!material) {
    throw new Error('Material not found');
  }

  // Tính diện tích
  const areaM2 = (widthCm * heightCm) / 10000;

  // Xác định phương pháp tính giá
  let pricingMethod = 'per_m2';
  if (areaM2 < 0.5) {
    pricingMethod = 'fixed';
  }

  // Tính giá vật liệu
  let materialCost = 0;
  if (pricingMethod === 'per_m2') {
    materialCost = material.price_per_m2 * areaM2;
  } else {
    // Sử dụng fixed_small_price nếu có, nếu không thì tính theo m2
    if (material.fixed_small_price && material.fixed_small_price > 0) {
      materialCost = material.fixed_small_price;
    } else {
      materialCost = material.price_per_m2 * areaM2;
    }
  }

  // Áp dụng tùy chọn sản xuất
  let optionsCost = 0;
  let optionsDetails = [];

  // Số mặt
  if (options.sides === 2) {
    materialCost *= 2;
    optionsDetails.push({ name: '2 mặt', cost: materialCost / 2 });
  }

  // Cán màng
  if (options.lamination) {
    const laminationOption = await db.query(
      `SELECT fixed_price FROM laser_production_options WHERE type = 'lamination' AND name = 'Cán màng'`
    );
    if (laminationOption.rows[0]) {
      optionsCost += laminationOption.rows[0].fixed_price;
      optionsDetails.push({ name: 'Cán màng', cost: laminationOption.rows[0].fixed_price });
    }
  }

  // Loại cắt
  if (options.cutting_type) {
    const cuttingOption = await db.query(
      `SELECT name, fixed_price FROM laser_production_options WHERE type = 'cutting' AND name = $1`,
      [options.cutting_type]
    );
    if (cuttingOption.rows[0]) {
      optionsCost += cuttingOption.rows[0].fixed_price;
      optionsDetails.push({
        name: `Cắt ${cuttingOption.rows[0].name}`,
        cost: cuttingOption.rows[0].fixed_price
      });
    }
  }

  // Xử lý bề mặt
  if (options.surface_treatment) {
    const surfaceOption = await db.query(
      `SELECT fixed_price FROM laser_production_options WHERE type = 'surface' AND name = 'Xử lý bề mặt'`
    );
    if (surfaceOption.rows[0]) {
      optionsCost += surfaceOption.rows[0].fixed_price;
      optionsDetails.push({ name: 'Xử lý bề mặt', cost: surfaceOption.rows[0].fixed_price });
    }
  }

  // Tính giá cắt
  const cuttingCost = material.cutting_price_per_m2 * areaM2;

  // Tính tổng chi phí
  const totalCost = materialCost + cuttingCost + optionsCost;

  // Tính giá bán cho khách (cộng lợi nhuận)
  const customerPrice = totalCost * (1 + material.retail_margin_pct / 100);

  // Lưu vào lịch sử tính giá
  await db.query(
    `INSERT INTO laser_price_calculations
     (material_id, width_cm, height_cm, area_m2, options, calculated_price, customer_price)
     VALUES ($1, $2, $3, $4, $5, $6, $7)`,
    [materialId, widthCm, heightCm, areaM2, JSON.stringify(options), totalCost, customerPrice]
  );

  return {
    material: {
      id: material.id,
      name: material.name,
      category: material.category
    },
    dimensions: {
      width_cm: widthCm,
      height_cm: heightCm,
      area_m2: areaM2
    },
    pricing: {
      method: pricingMethod,
      material_cost: materialCost,
      cutting_cost: cuttingCost,
      options_cost: optionsCost,
      total_cost: totalCost,
      profit_margin_pct: material.retail_margin_pct,
      customer_price: customerPrice
    },
    options: optionsDetails,
    breakdown: {
      material_per_m2: material.price_per_m2,
      cutting_per_m2: material.cutting_price_per_m2,
      fixed_small_price: material.fixed_small_price || 0
    }
  };
}

async function getPriceHistory(limit = 50) {
  const result = await db.query(
    `SELECT
       lpc.id, lpc.width_cm, lpc.height_cm, lpc.area_m2,
       lpc.calculated_price, lpc.customer_price, lpc.created_at,
       lm.name as material_name, lm.category
     FROM laser_price_calculations lpc
     JOIN laser_materials lm ON lpc.material_id = lm.id
     ORDER BY lpc.created_at DESC
     LIMIT $1`,
    [limit]
  );
  return result.rows;
}

module.exports = {
  findAll,
  findById,
  findByCategory,
  create,
  update,
  remove,
  findAllProductionOptions,
  findProductionOptionsByType,
  calculateDetailedPrice,
  getPriceHistory
};
