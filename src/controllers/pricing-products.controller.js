const pricingProductsRepo = require('../repositories/pricing-products.repository');

async function list(req, res) {
  try {
    const { category, active } = req.query;
    const products = await pricingProductsRepo.findAll({ category, active });
    res.json(products);
  } catch (err) {
    console.error('List pricing products error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const product = await pricingProductsRepo.findWithMaterials(req.params.id);
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }
    res.json(product);
  } catch (err) {
    console.error('Get pricing product error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { name, description, category, kiotviet_item_code, size_label, width_mm, height_mm } = req.body;

    if (!name) {
      return res.status(400).json({ error: 'name is required' });
    }

    const product = await pricingProductsRepo.create({
      name,
      description,
      category,
      kiotviet_item_code,
      size_label,
      width_mm,
      height_mm
    });

    res.status(201).json(product);
  } catch (err) {
    console.error('Create pricing product error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { name, description, category, active, kiotviet_item_code, size_label, width_mm, height_mm } = req.body;

    const product = await pricingProductsRepo.update(req.params.id, {
      name,
      description,
      category,
      active,
      kiotviet_item_code,
      size_label,
      width_mm,
      height_mm
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (err) {
    console.error('Update pricing product error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await pricingProductsRepo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete pricing product error:', err);

    if (err.code === 'PRODUCT_HAS_FIXED_PRICES') {
      return res.status(400).json({
        error: 'Không thể xóa sản phẩm vì đang có báo giá cố định đã lưu.',
        code: err.code
      });
    }

    if (err.code === 'PRODUCT_LINKED_TO_LABEL_TEMPLATES') {
      return res.status(400).json({
        error: 'Không thể xóa sản phẩm vì đang liên kết với mẫu tem.',
        code: err.code,
        linked_templates: err.linkedTemplates || []
      });
    }

    res.status(400).json({ error: err.message });
  }
}

async function getMaterials(req, res) {
  try {
    const materials = await pricingProductsRepo.getMaterialsByProduct(req.params.id);
    res.json(materials);
  } catch (err) {
    console.error('Get product materials error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function linkMaterial(req, res) {
  try {
    const { material_id } = req.body;

    if (!material_id) {
      return res.status(400).json({ error: 'material_id is required' });
    }

    await pricingProductsRepo.linkMaterial(req.params.id, material_id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Link material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function unlinkMaterial(req, res) {
  try {
    const { material_id } = req.body;

    if (!material_id) {
      return res.status(400).json({ error: 'material_id is required' });
    }

    await pricingProductsRepo.unlinkMaterial(req.params.id, material_id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Unlink material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getProductsByMaterial(req, res) {
  try {
    const products = await pricingProductsRepo.getProductsByMaterial(req.params.materialId);
    res.json(products);
  } catch (err) {
    console.error('Get products by material error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove,
  getMaterials,
  linkMaterial,
  unlinkMaterial,
  getProductsByMaterial
};
