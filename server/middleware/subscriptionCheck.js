const User = require('../models/User');

/**
 * Check subscription status from DB (not JWT — JWT can be stale).
 * Must run AFTER verifyToken.
 */
const checkSubscription = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select('subscriptionStatus');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
        data: null,
      });
    }

    if (user.subscriptionStatus !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Active subscription required to access this resource.',
        data: null,
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Subscription check failed.',
      data: null,
    });
  }
};

module.exports = checkSubscription;
