const User = require('../models/User');
const Draw = require('../models/Draw');
const Charity = require('../models/Charity');
const Donation = require('../models/Donation');
const WinnerVerification = require('../models/WinnerVerification');

/**
 * GET /api/admin/users
 * List all users with pagination.
 */
const getAllUsers = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;

    const users = await User.find()
      .select('-password')
      .populate('selectedCharity', 'name')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await User.countDocuments();

    return res.status(200).json({
      success: true,
      message: 'Users retrieved.',
      data: { users, total, page, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve users.',
      data: null,
    });
  }
};

/**
 * GET /api/admin/users/:id
 * Get a single user by ID.
 */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('selectedCharity', 'name');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User retrieved.',
      data: { user },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve user.',
      data: null,
    });
  }
};

/**
 * PUT /api/admin/users/:id
 * Admin: update user fields (role, subscription, charity, etc.).
 */
const updateUser = async (req, res) => {
  try {
    const allowedFields = [
      'name',
      'role',
      'subscriptionStatus',
      'subscriptionPlan',
      'selectedCharity',
      'charityContributionPercent',
    ];

    const updates = {};
    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const user = await User.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'User updated.',
      data: { user },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update user.',
      data: null,
    });
  }
};

/**
 * GET /api/admin/analytics
 * Dashboard analytics.
 */
const getAnalytics = async (req, res) => {
  try {
    const [
      totalUsers,
      activeMonthly,
      activeYearly,
      totalDraws,
      charities,
      totalDonations,
      pendingVerifications,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ subscriptionStatus: 'active', subscriptionPlan: 'monthly' }),
      User.countDocuments({ subscriptionStatus: 'active', subscriptionPlan: 'yearly' }),
      Draw.countDocuments({ status: 'published' }),
      Charity.find().select('name totalReceived'),
      Donation.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]),
      WinnerVerification.countDocuments({ verificationStatus: 'pending' }),
    ]);

    const totalCharityDonated = totalDonations[0]?.total || 0;

    // Recent draws
    const recentDraws = await Draw.find({ status: 'published' })
      .sort({ year: -1, month: -1 })
      .limit(5)
      .select('month year drawnNumbers prizePool');

    return res.status(200).json({
      success: true,
      message: 'Analytics retrieved.',
      data: {
        totalUsers,
        activeSubscribers: {
          monthly: activeMonthly,
          yearly: activeYearly,
          total: activeMonthly + activeYearly,
        },
        totalDraws,
        recentDraws,
        charityStats: {
          charities,
          totalDonated: totalCharityDonated,
        },
        pendingVerifications,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve analytics.',
      data: null,
    });
  }
};

module.exports = { getAllUsers, getUserById, updateUser, getAnalytics };
