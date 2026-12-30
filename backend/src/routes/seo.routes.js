const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const { getSeoSettings, saveSeoSettings } = require('../controllers/seo.controller');

const publicRouter = express.Router();
publicRouter.get('/', getSeoSettings);

const adminRouter = express.Router();
adminRouter.use(authMiddleware);
adminRouter.get('/', getSeoSettings);
adminRouter.put('/:pageKey', saveSeoSettings);

module.exports = { publicRouter, adminRouter };
