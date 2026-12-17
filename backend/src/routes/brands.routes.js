const express = require('express');

const authMiddleware = require('../middleware/auth.middleware');
const {
  getPublicBrands,
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} = require('../controllers/brands.controller');

const publicRouter = express.Router();
publicRouter.get('/brands', getPublicBrands);

const adminRouter = express.Router();
adminRouter.use(authMiddleware);

adminRouter.get('/brands', getBrands);
adminRouter.post('/brands', createBrand);
adminRouter.put('/brands/:id', updateBrand);
adminRouter.delete('/brands/:id', deleteBrand);

module.exports = { publicRouter, adminRouter };
