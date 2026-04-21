const repo = require('../repositories/label-templates.repository');

async function list(req, res) {
  try {
    const templates = await repo.getAll();
    res.json(templates);
  } catch (err) {
    console.error('List templates error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const template = await repo.getById(req.params.id);
    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }
    res.json(template);
  } catch (err) {
    console.error('Get template error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { template_name, product_name, kiotviet_item_code, size_label,
            width_mm, height_mm, material_type, note, product_id, material_id } = req.body;

    if (!template_name) {
      return res.status(400).json({ error: 'template_name is required' });
    }

    const template = await repo.create({
      template_name,
      product_name,
      kiotviet_item_code,
      size_label,
      width_mm,
      height_mm,
      material_type,
      note,
      product_id: product_id || null,
      material_id: material_id || null
    });

    res.status(201).json(template);
  } catch (err) {
    console.error('Create template error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { template_name, product_name, kiotviet_item_code, size_label,
            width_mm, height_mm, material_type, note, product_id, material_id } = req.body;

    if (!template_name) {
      return res.status(400).json({ error: 'template_name is required' });
    }

    const template = await repo.update(req.params.id, {
      template_name,
      product_name,
      kiotviet_item_code,
      size_label,
      width_mm,
      height_mm,
      material_type,
      note,
      product_id: product_id || null,
      material_id: material_id || null
    });

    if (!template) {
      return res.status(404).json({ error: 'Template not found' });
    }

    res.json(template);
  } catch (err) {
    console.error('Update template error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await repo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete template error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  list,
  getOne,
  create,
  update,
  remove
};
