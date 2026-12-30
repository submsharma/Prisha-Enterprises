const express = require('express');
const authMiddleware = require('../middleware/auth.middleware');
const superAdminMiddleware = require('../middleware/super-admin.middleware');
const {
  getAdminUsers,
  createAdminUser,
  updateAdminUser,
  updateAdminUserStatus,
} = require('../controllers/admin-users.controller');

const router = express.Router();
router.use(authMiddleware, superAdminMiddleware);
router.get('/', getAdminUsers);
router.post('/', createAdminUser);
router.put('/:id', updateAdminUser);
router.patch('/:id/status', updateAdminUserStatus);

module.exports = router;
