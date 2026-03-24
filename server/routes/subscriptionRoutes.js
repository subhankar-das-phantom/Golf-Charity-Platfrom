const express = require('express');
const router = express.Router();
const {
  activateSubscription,
  cancelSubscription,
  getSubscriptionStatus,
} = require('../controllers/subscriptionController');
const verifyToken = require('../middleware/auth');

router.post('/activate', verifyToken, activateSubscription);
router.post('/cancel', verifyToken, cancelSubscription);
router.get('/status', verifyToken, getSubscriptionStatus);

module.exports = router;
