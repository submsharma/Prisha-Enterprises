const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const { uploadProjectPhotos } = require('../middleware/upload.middleware');
const {
  getPublicProjects,
  getAdminProjects,
  createProject,
  updateProject,
  deleteProject,
} = require('../controllers/projects.controller');

const publicRouter = express.Router();
publicRouter.get('/', getPublicProjects);

const adminRouter = express.Router();
adminRouter.use(authMiddleware);
adminRouter.get('/', getAdminProjects);
adminRouter.post('/', uploadProjectPhotos, createProject);
adminRouter.put('/:id', uploadProjectPhotos, updateProject);
adminRouter.delete('/:id', deleteProject);

module.exports = { publicRouter, adminRouter };
