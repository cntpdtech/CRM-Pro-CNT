const projectsRepo = require('../repositories/projects.repository');

class ProjectsController {
  // GET /api/projects
  async getAllProjects(req, res) {
    try {
      const projects = await projectsRepo.findAllProjects();
      res.json({ success: true, data: projects });
    } catch (error) {
      console.error('Get projects error:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch projects' });
    }
  }

  // GET /api/projects/:id
  async getProjectById(req, res) {
    try {
      const { id } = req.params;
      const project = await projectsRepo.findProjectById(id);

      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      // Get related data
      const [items, payments, stats] = await Promise.all([
        projectsRepo.findItemsByProject(id),
        projectsRepo.findPaymentsByProject(id),
        projectsRepo.getProjectStats(id)
      ]);

      res.json({
        success: true,
        data: {
          ...project,
          items,
          payments,
          stats
        }
      });
    } catch (error) {
      console.error('Get project error:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch project' });
    }
  }

  // POST /api/projects
  async createProject(req, res) {
    try {
      const project = await projectsRepo.createProject(req.body);
      res.status(201).json({ success: true, data: project });
    } catch (error) {
      console.error('Create project error:', error);
      res.status(500).json({ success: false, error: 'Failed to create project' });
    }
  }

  // PUT /api/projects/:id
  async updateProject(req, res) {
    try {
      const { id } = req.params;
      const project = await projectsRepo.updateProject(id, req.body);

      if (!project) {
        return res.status(404).json({ success: false, error: 'Project not found' });
      }

      res.json({ success: true, data: project });
    } catch (error) {
      console.error('Update project error:', error);
      res.status(500).json({ success: false, error: 'Failed to update project' });
    }
  }

  // DELETE /api/projects/:id
  async deleteProject(req, res) {
    try {
      const { id } = req.params;
      await projectsRepo.deleteProject(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete project error:', error);
      res.status(500).json({ success: false, error: 'Failed to delete project' });
    }
  }

  // Project Items endpoints
  async getProjectItems(req, res) {
    try {
      const { projectId } = req.params;
      const items = await projectsRepo.findItemsByProject(projectId);
      res.json({ success: true, data: items });
    } catch (error) {
      console.error('Get items error:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch items' });
    }
  }

  async createItem(req, res) {
    try {
      const item = await projectsRepo.createItem(req.body);
      res.status(201).json({ success: true, data: item });
    } catch (error) {
      console.error('Create item error:', error);
      res.status(500).json({ success: false, error: 'Failed to create item' });
    }
  }

  async updateItem(req, res) {
    try {
      const { id } = req.params;
      const item = await projectsRepo.updateItem(id, req.body);
      res.json({ success: true, data: item });
    } catch (error) {
      console.error('Update item error:', error);
      res.status(500).json({ success: false, error: 'Failed to update item' });
    }
  }

  async deleteItem(req, res) {
    try {
      const { id } = req.params;
      await projectsRepo.deleteItem(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete item error:', error);
      res.status(500).json({ success: false, error: 'Failed to delete item' });
    }
  }

  // Project Payments endpoints
  async getProjectPayments(req, res) {
    try {
      const { projectId } = req.params;
      const payments = await projectsRepo.findPaymentsByProject(projectId);
      res.json({ success: true, data: payments });
    } catch (error) {
      console.error('Get payments error:', error);
      res.status(500).json({ success: false, error: 'Failed to fetch payments' });
    }
  }

  async createPayment(req, res) {
    try {
      const payment = await projectsRepo.createPayment(req.body);
      res.status(201).json({ success: true, data: payment });
    } catch (error) {
      console.error('Create payment error:', error);
      res.status(500).json({ success: false, error: 'Failed to create payment' });
    }
  }

  async deletePayment(req, res) {
    try {
      const { id } = req.params;
      await projectsRepo.deletePayment(id);
      res.json({ success: true });
    } catch (error) {
      console.error('Delete payment error:', error);
      res.status(500).json({ success: false, error: 'Failed to delete payment' });
    }
  }
}

module.exports = new ProjectsController();
