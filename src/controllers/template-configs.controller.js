const repo = require('../repositories/template-configs.repository');

async function listByTemplate(req, res) {
  try {
    const configs = await repo.getByTemplateId(req.params.templateId);
    res.json(configs);
  } catch (err) {
    console.error('List configs error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function getOne(req, res) {
  try {
    const config = await repo.getById(req.params.id);
    if (!config) {
      return res.status(404).json({ error: 'Config not found' });
    }
    res.json(config);
  } catch (err) {
    console.error('Get config error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function create(req, res) {
  try {
    const { label_template_id, paper_size_id, labels_per_sheet, is_active_version, note } = req.body;

    if (!label_template_id || !paper_size_id || !labels_per_sheet) {
      return res.status(400).json({
        error: 'label_template_id, paper_size_id, labels_per_sheet are required'
      });
    }

    if (labels_per_sheet <= 0) {
      return res.status(400).json({ error: 'labels_per_sheet must be greater than 0' });
    }

    const config = await repo.create({
      label_template_id,
      paper_size_id,
      labels_per_sheet,
      is_active_version,
      note
    });

    res.status(201).json(config);
  } catch (err) {
    console.error('Create config error:', err);
    if (err.code === '23505') { // unique violation
      return res.status(409).json({ error: 'Config for this template and paper size already exists' });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function update(req, res) {
  try {
    const { labels_per_sheet, is_active_version, note } = req.body;

    if (!labels_per_sheet) {
      return res.status(400).json({ error: 'labels_per_sheet is required' });
    }

    if (labels_per_sheet <= 0) {
      return res.status(400).json({ error: 'labels_per_sheet must be greater than 0' });
    }

    const config = await repo.update(req.params.id, {
      labels_per_sheet,
      is_active_version,
      note
    });

    if (!config) {
      return res.status(404).json({ error: 'Config not found' });
    }

    res.json(config);
  } catch (err) {
    console.error('Update config error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

async function remove(req, res) {
  try {
    await repo.remove(req.params.id);
    res.json({ ok: true });
  } catch (err) {
    console.error('Delete config error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = {
  listByTemplate,
  getOne,
  create,
  update,
  remove
};
