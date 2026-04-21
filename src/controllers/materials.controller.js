const repo = require('../repositories/materials.repository');

class MaterialsController {
  async list(req, res) {
    try {
      const materials = await repo.findAll();
      res.json(materials);
    } catch (error) {
      console.error('Error fetching materials:', error);
      res.status(500).json({ error: 'Failed to fetch materials' });
    }
  }

  async getOne(req, res) {
    try {
      const { id } = req.params;
      const material = await repo.findById(id);

      if (!material) {
        return res.status(404).json({ error: 'Material not found' });
      }

      res.json(material);
    } catch (error) {
      console.error('Error fetching material:', error);
      res.status(500).json({ error: 'Failed to fetch material' });
    }
  }

  async create(req, res) {
    try {
      const { name, description } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Material name is required' });
      }

      const material = await repo.create({ name, description });
      res.status(201).json(material);
    } catch (error) {
      console.error('Error creating material:', error);
      if (error.code === '23505') { // Unique violation
        return res.status(400).json({ error: 'Material name already exists' });
      }
      res.status(500).json({ error: 'Failed to create material' });
    }
  }

  async update(req, res) {
    try {
      const { id } = req.params;
      const { name, description } = req.body;

      if (!name) {
        return res.status(400).json({ error: 'Material name is required' });
      }

      const material = await repo.update(id, { name, description });

      if (!material) {
        return res.status(404).json({ error: 'Material not found' });
      }

      res.json(material);
    } catch (error) {
      console.error('Error updating material:', error);
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Material name already exists' });
      }
      res.status(500).json({ error: 'Failed to update material' });
    }
  }

  async remove(req, res) {
    try {
      const { id } = req.params;
      await repo.remove(id);
      res.json({ ok: true });
    } catch (error) {
      console.error('Error deleting material:', error);
      res.status(400).json({ error: error.message });
    }
  }
}

module.exports = new MaterialsController();
