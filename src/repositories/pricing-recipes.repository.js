const db = require('../config/db');

async function findAll(filters = {}) {
  let query = `
    SELECT r.*, p.name as product_name
    FROM pricing_recipes r
    INNER JOIN pricing_products p ON p.id = r.product_id
    WHERE 1=1
  `;
  const params = [];
  let paramCount = 0;

  if (filters.product_id) {
    paramCount++;
    query += ` AND r.product_id = $${paramCount}`;
    params.push(filters.product_id);
  }

  if (filters.active !== undefined) {
    paramCount++;
    query += ` AND r.active = $${paramCount}`;
    params.push(filters.active);
  }

  query += ` ORDER BY p.name ASC, r.name ASC`;

  const result = await db.query(query, params);
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT r.*, p.name as product_name
     FROM pricing_recipes r
     INNER JOIN pricing_products p ON p.id = r.product_id
     WHERE r.id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findWithSteps(id) {
  const recipe = await findById(id);
  if (!recipe) return null;

  const steps = await db.query(
    `SELECT
      rs.*,
      m.name as material_name,
      m.material_type,
      m.price_per_m2,
      m.price_per_m2_calculated,
      s.name as service_name,
      s.price_per_m2 as service_price_per_m2,
      s.min_charge as service_min_charge
    FROM pricing_recipe_steps rs
    LEFT JOIN pricing_materials m ON m.id = rs.material_id
    LEFT JOIN pricing_services s ON s.id = rs.service_id
    WHERE rs.recipe_id = $1
    ORDER BY rs.step_order ASC`,
    [id]
  );

  recipe.steps = steps.rows;
  return recipe;
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO pricing_recipes (
      product_id, name, description, profit_margin_pct,
      min_area_m2, fixed_price_under_min
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      data.product_id,
      data.name,
      data.description,
      data.profit_margin_pct || 200,
      data.min_area_m2 || 0.5,
      data.fixed_price_under_min
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE pricing_recipes
    SET name = $1,
        description = $2,
        profit_margin_pct = $3,
        min_area_m2 = $4,
        fixed_price_under_min = $5,
        active = $6,
        updated_at = NOW()
    WHERE id = $7
    RETURNING *`,
    [
      data.name,
      data.description,
      data.profit_margin_pct,
      data.min_area_m2,
      data.fixed_price_under_min,
      data.active !== undefined ? data.active : true,
      id
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  // Steps will be cascade deleted
  await db.query('DELETE FROM pricing_recipes WHERE id = $1', [id]);
}

// Recipe Steps
async function getSteps(recipeId) {
  const result = await db.query(
    `SELECT
      rs.*,
      m.name as material_name,
      m.material_type,
      m.price_per_m2,
      m.price_per_m2_calculated,
      s.name as service_name,
      s.price_per_m2 as service_price_per_m2,
      s.min_charge as service_min_charge
    FROM pricing_recipe_steps rs
    LEFT JOIN pricing_materials m ON m.id = rs.material_id
    LEFT JOIN pricing_services s ON s.id = rs.service_id
    WHERE rs.recipe_id = $1
    ORDER BY rs.step_order ASC`,
    [recipeId]
  );
  return result.rows;
}

async function addStep(data) {
  const result = await db.query(
    `INSERT INTO pricing_recipe_steps (
      recipe_id, step_order, step_type, material_id,
      service_id, quantity_multiplier, note
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *`,
    [
      data.recipe_id,
      data.step_order,
      data.step_type,
      data.material_id,
      data.service_id,
      data.quantity_multiplier || 1,
      data.note
    ]
  );
  return result.rows[0];
}

async function updateStep(id, data) {
  const result = await db.query(
    `UPDATE pricing_recipe_steps
    SET step_order = $1,
        quantity_multiplier = $2,
        note = $3
    WHERE id = $4
    RETURNING *`,
    [
      data.step_order,
      data.quantity_multiplier,
      data.note,
      id
    ]
  );
  return result.rows[0];
}

async function removeStep(id) {
  await db.query('DELETE FROM pricing_recipe_steps WHERE id = $1', [id]);
}

module.exports = {
  findAll,
  findById,
  findWithSteps,
  create,
  update,
  remove,
  getSteps,
  addStep,
  updateStep,
  removeStep
};
