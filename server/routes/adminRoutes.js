const express = require('express');
const router = express.Router();
const {
  getAllUsers,
  getUserById,
  updateUser,
  getAnalytics,
} = require('../controllers/adminController');
const verifyToken = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');

// All admin routes require authentication + admin role
router.use(verifyToken, requireRole('admin'));

router.get('/analytics', getAnalytics);
router.get('/users', getAllUsers);
router.get('/users/:id', getUserById);
router.put('/users/:id', updateUser);

module.exports = router;
