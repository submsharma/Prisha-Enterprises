const express = require('express');

const authMiddleware = require('../middleware/auth.middleware');
const {
  getEnquiries,
  updateEnquiryStatus,
} = require('../controllers/enquiries.controller');

const router = express.Router();

router.use(authMiddleware);

router.get('/', getEnquiries);
router.patch('/:id/status', updateEnquiryStatus);

module.exports = router;
