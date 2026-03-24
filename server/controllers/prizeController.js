const User = require('../models/User');
const DrawConfig = require('../models/DrawConfig');
const { calculatePool } = require('../utils/prizeCalculator');

/**
 * GET /api/prizes/pool
 * Calculate and return the current prize pool.
 */
const getCurrentPool = async (req, res) => {
  try {
    const monthlyCount = await User.countDocuments({
      subscriptionStatus: 'active',
      subscriptionPlan: 'monthly',
    });
    const yearlyCount = await User.countDocuments({
      subscriptionStatus: 'active',
      subscriptionPlan: 'yearly',
    });

    const config = await DrawConfig.getConfig();

    const pool = calculatePool(
      monthlyCount,
      yearlyCount,
      parseInt(process.env.MONTHLY_PRICE, 10) || 999,
      parseInt(process.env.YEARLY_PRICE, 10) || 9999,
      parseFloat(process.env.POOL_CONTRIBUTION_RATE) || 0.1,
      config.jackpotRollover
    );

    return res.status(200).json({
      success: true,
      message: 'Current prize pool calculated.',
      data: {
        totalPool: pool.totalPool,
        basePool: pool.basePool,
        jackpotRollover: pool.jackpotRollover,
        activeSubscribers: { monthly: monthlyCount, yearly: yearlyCount },
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to calculate prize pool.',
      data: null,
    });
  }
};

module.exports = { getCurrentPool };
