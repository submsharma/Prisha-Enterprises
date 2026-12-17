const express = require('express');

const authMiddleware = require('../middleware/auth.middleware');
const { uploadProductImage } = require('../middleware/upload.middleware');
const uploadImage = require('../controllers/uploads.controller');
const {
  getPublicProducts,
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateFeaturedStatus,
} = require('../controllers/products.controller');

const publicRouter = express.Router();
publicRouter.get('/products', getPublicProducts);

const adminRouter = express.Router();
adminRouter.use(authMiddleware);

adminRouter.get('/products', getProducts);
adminRouter.get('/products/:id', getProduct);
adminRouter.post('/products/upload-image', uploadProductImage, uploadImage);
adminRouter.post('/products', createProduct);
adminRouter.post('/products/update/:id', updateProduct);
adminRouter.post('/products/delete/:id', deleteProduct);
adminRouter.post('/products/status/:id/', updateProductStatus);
adminRouter.post('/products/featured/:id', updateFeaturedStatus);

module.exports = { publicRouter, adminRouter };