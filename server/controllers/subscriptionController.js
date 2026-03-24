const User = require('../models/User');
const Donation = require('../models/Donation');
const Charity = require('../models/Charity');

const activateSubscription = async (req, res) => {
  try {
    const { plan } = req.body;
    if (plan !== 'monthly' && plan !== 'yearly') {
      return res.status(400).json({ success: false, message: 'Invalid plan. Must be "monthly" or "yearly".' });
    }

    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.subscriptionStatus = 'active';
    user.subscriptionPlan = plan;
    await user.save();

    // Auto-create charity donation from subscription payment
    if (user.selectedCharity && user.charityContributionPercent > 0) {
      const price = plan === 'monthly' ? parseInt(process.env.MONTHLY_PRICE, 10) || 999 : parseInt(process.env.YEARLY_PRICE, 10) || 9999;
      const charityAmount = Math.round(price * (user.charityContributionPercent / 100));

      if (charityAmount > 0) {
        await Donation.create({
          user: user._id,
          charity: user.selectedCharity,
          amount: charityAmount,
          type: 'subscription'
        });

        await Charity.findByIdAndUpdate(user.selectedCharity, {
          $inc: { totalReceived: charityAmount }
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Subscription activated.',
      data: { subscriptionStatus: user.subscriptionStatus, subscriptionPlan: user.subscriptionPlan }
    });
  } catch (error) {
    console.error('Activate subscription error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const cancelSubscription = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    user.subscriptionStatus = 'cancelled';
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Subscription cancelled.',
      data: { subscriptionStatus: 'cancelled' }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message || 'Server Error' });
  }
};

const getSubscriptionStatus = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('subscriptionStatus subscriptionPlan');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Subscription status retrieved.',
      data: {
        subscriptionStatus: user.subscriptionStatus,
        subscriptionPlan: user.subscriptionPlan,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve subscription status.',
      data: null,
    });
  }
};

module.exports = { activateSubscription, cancelSubscription, getSubscriptionStatus };
