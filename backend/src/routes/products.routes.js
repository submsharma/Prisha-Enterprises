const express = require('express');

const authMiddleware = require('../middleware/auth.middleware');
const { uploadProductImage } = require('../middleware/upload.middleware');
const uploadImage = require('../controllers/uploads.controller');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateFeaturedStatus,
} = require('../controllers/products.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/products', getProducts);
router.get('/products/:id', getProduct);
router.post('/products/upload-image', uploadProductImage, uploadImage);
router.post('/products', createProduct);
router.post('/products/update/:id', updateProduct);
router.post('/products/delete/:id', deleteProduct);
router.post('/products/status/:id/', updateProductStatus);
router.post('/products/featured/:id', updateFeaturedStatus);

module.exports = router;