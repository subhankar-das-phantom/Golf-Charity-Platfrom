const express = require('express');
const router = express.Router();
const { submitScore, getMyScores, adminEditScore } = require('../controllers/scoreController');
const verifyToken = require('../middleware/auth');
const checkSubscription = require('../middleware/subscriptionCheck');
const requireRole = require('../middleware/roleCheck');

// Subscriber routes
router.post('/', verifyToken, checkSubscription, submitScore);
router.get('/', verifyToken, checkSubscription, getMyScores);

// Admin route
router.put('/:userId/:scoreId', verifyToken, requireRole('admin'), adminEditScore);

module.exports = router;
