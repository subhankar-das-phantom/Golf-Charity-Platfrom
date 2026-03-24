const Charity = require('../models/Charity');
const Donation = require('../models/Donation');

/**
 * GET /api/charities
 * Public list of active charities.
 */
const listCharities = async (req, res) => {
  try {
    const charities = await Charity.find({ isActive: true }).select(
      'name description website totalReceived'
    );

    return res.status(200).json({
      success: true,
      message: 'Charities retrieved.',
      data: { charities },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve charities.',
      data: null,
    });
  }
};

/**
 * POST /api/charities
 * Admin: create a charity.
 */
const createCharity = async (req, res) => {
  try {
    const { name, description, website } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Charity name is required.',
        data: null,
      });
    }

    const charity = await Charity.create({ name, description, website });

    return res.status(201).json({
      success: true,
      message: 'Charity created.',
      data: { charity },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create charity.',
      data: null,
    });
  }
};

/**
 * PUT /api/charities/:id
 * Admin: update a charity.
 */
const updateCharity = async (req, res) => {
  try {
    const { name, description, website, isActive } = req.body;

    const charity = await Charity.findByIdAndUpdate(
      req.params.id,
      { name, description, website, isActive },
      { new: true, runValidators: true }
    );

    if (!charity) {
      return res.status(404).json({
        success: false,
        message: 'Charity not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Charity updated.',
      data: { charity },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update charity.',
      data: null,
    });
  }
};

/**
 * DELETE /api/charities/:id
 * Admin: soft-delete (deactivate) a charity.
 */
const deleteCharity = async (req, res) => {
  try {
    const charity = await Charity.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!charity) {
      return res.status(404).json({
        success: false,
        message: 'Charity not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Charity deactivated.',
      data: { charity },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete charity.',
      data: null,
    });
  }
};

/**
 * POST /api/charities/donate
 * User: make an independent donation (not tied to subscription).
 */
const makeIndependentDonation = async (req, res) => {
  try {
    const { charityId, amount } = req.body;

    if (!charityId || !amount || amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'charityId and a positive amount are required.',
        data: null,
      });
    }

    const charity = await Charity.findById(charityId);
    if (!charity || !charity.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Charity not found or inactive.',
        data: null,
      });
    }

    const donation = await Donation.create({
      user: req.user.userId,
      charity: charityId,
      amount,
      type: 'independent',
    });

    // Update charity totalReceived
    await Charity.findByIdAndUpdate(charityId, {
      $inc: { totalReceived: amount },
    });

    return res.status(201).json({
      success: true,
      message: 'Donation recorded.',
      data: { donation },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to record donation.',
      data: null,
    });
  }
};

/**
 * GET /api/charities/stats
 * Admin: charity statistics.
 */
const getCharityStats = async (req, res) => {
  try {
    const charities = await Charity.find().select('name totalReceived isActive');

    const totalDonated = charities.reduce((sum, c) => sum + c.totalReceived, 0);

    return res.status(200).json({
      success: true,
      message: 'Charity stats retrieved.',
      data: { charities, totalDonated },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve charity stats.',
      data: null,
    });
  }
};

module.exports = {
  listCharities,
  createCharity,
  updateCharity,
  deleteCharity,
  makeIndependentDonation,
  getCharityStats,
};
