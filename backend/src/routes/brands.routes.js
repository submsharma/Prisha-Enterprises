const express = require('express');

const authMiddleware = require('../middleware/auth.middleware');
const {
  getBrands,
  createBrand,
  updateBrand,
  deleteBrand,
} = require('../controllers/brands.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/brands', getBrands);
router.post('/brands', createBrand);
router.put('/brands/:id', updateBrand);
router.delete('/brands/:id', deleteBrand);

module.exports = router;
