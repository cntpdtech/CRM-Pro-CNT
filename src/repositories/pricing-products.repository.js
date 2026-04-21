const db = require('../config/db');

async function findAll(filters = {}) {
  let query = `SELECT * FROM pricing_products WHERE 1=1`;
  const params = [];
  let paramCount = 0;

  if (filters.category) {
    paramCount++;
    query += ` AND category = $${paramCount}`;
    params.push(filters.category);
  }

  if (filters.active !== undefined) {
    paramCount++;
    query += ` AND active = $${paramCount}`;
    params.push(filters.active);
  }

  query += ` ORDER BY category ASC, name ASC`;

  const result = await db.query(query, params);
  return result.rows;
}

async function findById(id) {
  const result = await db.query(
    `SELECT * FROM pricing_products WHERE id = $1`,
    [id]
  );
  return result.rows[0];
}

async function findWithMaterials(id) {
  const product = await findById(id);
  if (!product) return null;

  const materials = await db.query(
    `SELECT m.*
     FROM pricing_materials m
     INNER JOIN pricing_product_materials pm ON pm.material_id = m.id
     WHERE pm.product_id = $1 AND m.active = TRUE
     ORDER BY m.category, m.name`,
    [id]
  );

  product.materials = materials.rows;
  return product;
}

async function create(data) {
  const result = await db.query(
    `INSERT INTO pricing_products (name, description, category, kiotviet_item_code, size_label, width_mm, height_mm)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [
      data.name,
      data.description,
      data.category,
      data.kiotviet_item_code || null,
      data.size_label || null,
      data.width_mm ?? null,
      data.height_mm ?? null
    ]
  );
  return result.rows[0];
}

async function update(id, data) {
  const result = await db.query(
    `UPDATE pricing_products
     SET name = $1,
         description = $2,
         category = $3,
         active = $4,
         kiotviet_item_code = $5,
         size_label = $6,
         width_mm = $7,
         height_mm = $8,
         updated_at = NOW()
     WHERE id = $9
     RETURNING *`,
    [
      data.name,
      data.description,
      data.category,
      data.active !== undefined ? data.active : true,
      data.kiotviet_item_code || null,
      data.size_label || null,
      data.width_mm ?? null,
      data.height_mm ?? null,
      id
    ]
  );
  return result.rows[0];
}

async function remove(id) {
  // Check if product has fixed prices
  const checkResult = await db.query(
    'SELECT id FROM pricing_fixed_prices WHERE product_id = $1 LIMIT 1',
    [id]
  );

  if (checkResult.rows.length > 0) {
    const error = new Error('Cannot delete product that has saved fixed prices');
    error.code = 'PRODUCT_HAS_FIXED_PRICES';
    throw error;
  }

  // Check if product is linked to label templates
  const linkedTemplatesResult = await db.query(
    `SELECT id, template_name, active
     FROM label_templates
     WHERE product_id = $1
     ORDER BY created_at DESC`,
    [id]
  );

  const activeLinkedTemplates = linkedTemplatesResult.rows.filter(t => t.active === true);

  if (activeLinkedTemplates.length > 0) {
    const error = new Error('Product is linked to label templates');
    error.code = 'PRODUCT_LINKED_TO_LABEL_TEMPLATES';
    error.linkedTemplates = activeLinkedTemplates;
    throw error;
  }

  // Auto-detach inactive templates to allow product cleanup
  if (linkedTemplatesResult.rows.length > 0) {
    await db.query(
      `UPDATE label_templates
       SET product_id = NULL,
           updated_at = NOW()
       WHERE product_id = $1 AND active = FALSE`,
      [id]
    );
  }

  // Delete product-material links first
  await db.query('DELETE FROM pricing_product_materials WHERE product_id = $1', [id]);

  // Delete product
  await db.query('DELETE FROM pricing_products WHERE id = $1', [id]);
}

async function linkMaterial(productId, materialId) {
  const result = await db.query(
    `INSERT INTO pricing_product_materials (product_id, material_id)
     VALUES ($1, $2)
     ON CONFLICT (product_id, material_id) DO NOTHING
     RETURNING *`,
    [productId, materialId]
  );
  return result.rows[0];
}

async function unlinkMaterial(productId, materialId) {
  await db.query(
    `DELETE FROM pricing_product_materials
     WHERE product_id = $1 AND material_id = $2`,
    [productId, materialId]
  );
}

async function getMaterialsByProduct(productId) {
  const result = await db.query(
    `SELECT m.*
     FROM pricing_materials m
     INNER JOIN pricing_product_materials pm ON pm.material_id = m.id
     WHERE pm.product_id = $1 AND m.active = TRUE
     ORDER BY m.category, m.name`,
    [productId]
  );
  return result.rows;
}

async function getProductsByMaterial(materialId) {
  const result = await db.query(
    `SELECT p.*
     FROM pricing_products p
     INNER JOIN pricing_product_materials pm ON pm.product_id = p.id
     WHERE pm.material_id = $1 AND p.active = TRUE
     ORDER BY p.category, p.name`,
    [materialId]
  );
  return result.rows;
}

module.exports = {
  findAll,
  findById,
  findWithMaterials,
  create,
  update,
  remove,
  linkMaterial,
  unlinkMaterial,
  getMaterialsByProduct,
  getProductsByMaterial
};
