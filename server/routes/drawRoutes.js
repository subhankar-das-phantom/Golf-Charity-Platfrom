const express = require('express');
const router = express.Router();
const {
  simulateDraw,
  publishDraw,
  getDrawHistory,
  getDrawById,
} = require('../controllers/drawController');
const verifyToken = require('../middleware/auth');
const requireRole = require('../middleware/roleCheck');

// Admin-only
router.post('/simulate', verifyToken, requireRole('admin'), simulateDraw);
router.post('/publish', verifyToken, requireRole('admin'), publishDraw);

// Protected (any authenticated user)
router.get('/', verifyToken, getDrawHistory);
router.get('/:id', verifyToken, getDrawById);

module.exports = router;
