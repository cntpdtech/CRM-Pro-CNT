const express = require('express');
const router = express.Router();
const projectsController = require('../controllers/projects.controller');
const { verifyToken } = require('../middleware/auth');

// All routes require authentication
router.use(verifyToken);

// Projects
router.get('/', projectsController.getAllProjects);
router.get('/:id', projectsController.getProjectById);
router.post('/', projectsController.createProject);
router.put('/:id', projectsController.updateProject);
router.delete('/:id', projectsController.deleteProject);

// Project Items
router.get('/:projectId/items', projectsController.getProjectItems);
router.post('/items', projectsController.createItem);
router.put('/items/:id', projectsController.updateItem);
router.delete('/items/:id', projectsController.deleteItem);

// Project Payments
router.get('/:projectId/payments', projectsController.getProjectPayments);
router.post('/payments', projectsController.createPayment);
router.delete('/payments/:id', projectsController.deletePayment);

module.exports = router;
