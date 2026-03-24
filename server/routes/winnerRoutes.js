const express = require('express');
const router = express.Router();
const {
  uploadProof,
  reviewWinner,
  markPaid,
  getMyWins,
  getPendingVerifications,
} = require('../controllers/winnerController');
const verifyToken = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');

// User routes
router.get('/me', verifyToken, getMyWins);
router.post('/:id/proof', verifyToken, uploadProof);

// Admin routes
router.get('/pending', verifyToken, requireRole('admin'), getPendingVerifications);
router.put('/:id/review', verifyToken, requireRole('admin'), reviewWinner);
router.put('/:id/pay', verifyToken, requireRole('admin'), markPaid);

module.exports = router;
