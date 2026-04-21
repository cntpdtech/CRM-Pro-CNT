const db = require('../config/db');

/**
 * Product Recipes Repository
 * Quản lý công thức sản phẩm
 */

async function findAll() {
  const result = await db.query(
    `SELECT id, name, description, category, menu_size, active,
            created_at, updated_at
     FROM product_recipes
     ORDER BY category, name`
  );
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT id, name, description, category, menu_size, active,
            created_at, updated_at
     FROM product_recipes
     WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findByIdWithItems(id) {
  // Lấy thông tin recipe
  const recipe = await findById(id);
  if (!recipe) return null;

  // Lấy các items
  const itemsResult = await db.query(
    `SELECT ri.id, ri.item_type, ri.quantity, ri.order_index, ri.notes,
            ri.printing_service_id, ri.processing_service_id, ri.material_id,
            ps.name as printing_name, ps.dealer_price_per_m2 as printing_dealer_price,
            ps.retail_price_per_m2 as printing_retail_price,
            prs.name as service_name, prs.price_type as service_price_type,
            prs.dealer_price_per_m2 as service_dealer_price_m2,
            prs.dealer_fixed_price as service_dealer_fixed,
            prs.retail_price_per_m2 as service_retail_price_m2,
            prs.retail_fixed_price as service_retail_fixed,
            lm.name as material_name, lm.dealer_price_per_m2 as material_dealer_price,
            lm.retail_price_per_m2 as material_retail_price
     FROM recipe_items ri
     LEFT JOIN printing_services ps ON ri.printing_service_id = ps.id
     LEFT JOIN processing_services prs ON ri.processing_service_id = prs.id
     LEFT JOIN laser_materials lm ON ri.material_id = lm.id
     WHERE ri.recipe_id = $1
     ORDER BY ri.order_index`,
    [id]
  );

  recipe.items = itemsResult.rows;
  return recipe;
}

async function create(data) {
  const { name, description, category, menu_size } = data;

  const result = await db.query(
    `INSERT INTO product_recipes
     (name, description, category, menu_size)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, description, category, menu_size, active`,
    [name, description, category, menu_size]
  );

  return result.rows[0];
}

async function update(id, data) {
  const { name, description, category, menu_size, active } = data;

  const result = await db.query(
    `UPDATE product_recipes
     SET name = COALESCE($1, name),
         description = COALESCE($2, description),
         category = COALESCE($3, category),
         menu_size = COALESCE($4, menu_size),
         active = COALESCE($5, active),
         updated_at = CURRENT_TIMESTAMP
     WHERE id = $6
     RETURNING id, name, description, category, menu_size, active`,
    [name, description, category, menu_size, active, id]
  );

  return result.rows[0];
}

async function remove(id) {
  await db.query('DELETE FROM product_recipes WHERE id = $1', [id]);
}

// Recipe Items
async function addItem(recipeId, itemData) {
  const {
    item_type,
    printing_service_id,
    processing_service_id,
    material_id,
    quantity,
    order_index,
    notes
  } = itemData;

  const result = await db.query(
    `INSERT INTO recipe_items
     (recipe_id, item_type, printing_service_id, processing_service_id, material_id, quantity, order_index, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [recipeId, item_type, printing_service_id, processing_service_id, material_id, quantity || 1, order_index || 0, notes]
  );

  return result.rows[0];
}

async function removeItem(itemId) {
  await db.query('DELETE FROM recipe_items WHERE id = $1', [itemId]);
}

async function updateItem(itemId, itemData) {
  const { quantity, order_index, notes } = itemData;

  const result = await db.query(
    `UPDATE recipe_items
     SET quantity = COALESCE($1, quantity),
         order_index = COALESCE($2, order_index),
         notes = COALESCE($3, notes)
     WHERE id = $4
     RETURNING id`,
    [quantity, order_index, notes, itemId]
  );

  return result.rows[0];
}

// Tính giá theo công thức
async function calculatePrice(recipeId, width_m, height_m) {
  const recipe = await findByIdWithItems(recipeId);
  if (!recipe) {
    throw new Error('Recipe not found');
  }

  const area_m2 = width_m * height_m;
  let dealer_total = 0;
  let retail_total = 0;
  const breakdown = [];

  for (const item of recipe.items) {
    let item_dealer_price = 0;
    let item_retail_price = 0;
    let item_name = '';

    if (item.item_type === 'printing') {
      item_name = item.printing_name;
      item_dealer_price = parseFloat(item.printing_dealer_price) * area_m2 * parseFloat(item.quantity);
      item_retail_price = parseFloat(item.printing_retail_price) * area_m2 * parseFloat(item.quantity);
    } else if (item.item_type === 'service') {
      item_name = item.service_name;
      if (item.service_price_type === 'per_m2') {
        item_dealer_price = parseFloat(item.service_dealer_price_m2) * area_m2 * parseFloat(item.quantity);
        item_retail_price = parseFloat(item.service_retail_price_m2) * area_m2 * parseFloat(item.quantity);
      } else {
        item_dealer_price = parseFloat(item.service_dealer_fixed) * parseFloat(item.quantity);
        item_retail_price = parseFloat(item.service_retail_fixed) * parseFloat(item.quantity);
      }
    } else if (item.item_type === 'material') {
      item_name = item.material_name;
      item_dealer_price = parseFloat(item.material_dealer_price) * area_m2 * parseFloat(item.quantity);
      item_retail_price = parseFloat(item.material_retail_price) * area_m2 * parseFloat(item.quantity);
    }

    dealer_total += item_dealer_price;
    retail_total += item_retail_price;

    breakdown.push({
      name: item_name,
      type: item.item_type,
      quantity: parseFloat(item.quantity),
      dealer_price: item_dealer_price,
      retail_price: item_retail_price,
      notes: item.notes
    });
  }

  return {
    recipe: {
      id: recipe.id,
      name: recipe.name,
      category: recipe.category,
      menu_size: recipe.menu_size
    },
    dimensions: {
      width_m,
      height_m,
      area_m2
    },
    breakdown,
    total: {
      dealer_price: dealer_total,
      retail_price: retail_total
    }
  };
}

module.exports = {
  findAll,
  findById,
  findByIdWithItems,
  create,
  update,
  remove,
  addItem,
  removeItem,
  updateItem,
  calculatePrice
};
