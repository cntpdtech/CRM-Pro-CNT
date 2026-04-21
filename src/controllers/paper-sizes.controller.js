const repo = require('../repositories/paper-sizes.repository');

async function list(req, res) {
  try {
    const paperSizes = await repo.getAll();
    res.json(paperSizes);
  } catch (err) {
    console.error('List paper sizes error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const paperSize = await repo.getById(req.params.id);
    if (!paperSize) {
      return res.status(404).json({ error: 'Paper size not found' });
    }
    res.json(paperSize);
  } catch (err) {
    console.error('Get paper size error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { name, width_mm, height_mm, unit, is_common, note } = req.body;

    if (!name || !width_mm || !height_mm) {
      return res.status(400).json({ error: 'name, width_mm, height_mm are required' });
    }

    const paperSize = await repo.create({
      name,
      width_mm,
      height_mm,
      unit,
      is_common,
      note
    });

    res.status(201).json(paperSize);
  } catch (err) {
    console.error('Create paper size error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { name, width_mm, height_mm, unit, is_common, note } = req.body;

    if (!name || !width_mm || !height_mm) {
      return res.status(400).json({ error: 'name, width_mm, height_mm are required' });
    }

    const paperSize = await repo.update(req.params.id, {
      name,
      width_mm,
      height_mm,
      unit,
      is_common,
      note
    });

    if (!paperSize) {
      return res.status(404).json({ error: 'Paper size not found' });
    }

    res.json(paperSize);
  } catch (err) {
    console.error('Update paper size error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await repo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete paper size error:', err);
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
