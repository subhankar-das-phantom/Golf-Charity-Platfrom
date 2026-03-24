const express = require('express');
const router = express.Router();
const {
  listCharities,
  createCharity,
  updateCharity,
  deleteCharity,
  makeIndependentDonation,
  getCharityStats,
} = require('../controllers/charityController');
const verifyToken = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');

// Public
router.get('/', listCharities);

// Admin stats (must be before /:id to avoid conflict)
router.get('/stats', verifyToken, requireRole('admin'), getCharityStats);

// Protected — any authenticated user
router.post('/donate', verifyToken, makeIndependentDonation);

// Admin CRUD
router.post('/', verifyToken, requireRole('admin'), createCharity);
router.put('/:id', verifyToken, requireRole('admin'), updateCharity);
router.delete('/:id', verifyToken, requireRole('admin'), deleteCharity);

module.exports = router;
