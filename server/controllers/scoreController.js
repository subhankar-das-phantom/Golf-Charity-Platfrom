const scoreManager = require('../utils/scoreManager');

/**
 * POST /api/scores
 * Submit a new score. Delegates all DB logic to scoreManager.
 */
const submitScore = async (req, res) => {
  try {
    const { value, date } = req.body;

    if (value === undefined || value < 1 || value > 45) {
      return res.status(400).json({
        success: false,
        message: 'Score value must be between 1 and 45.',
        data: null,
      });
    }

    const scoreDoc = await scoreManager.addScore(
      req.user.userId,
      value,
      date ? new Date(date) : undefined
    );

    return res.status(201).json({
      success: true,
      message: 'Score submitted successfully.',
      data: { scores: scoreDoc.scores },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit score.',
      data: null,
    });
  }
};

/**
 * GET /api/scores
 * Get current user's scores (sorted newest first by scoreManager).
 */
const getMyScores = async (req, res) => {
  try {
    const scoreDoc = await scoreManager.getScores(req.user.userId);

    return res.status(200).json({
      success: true,
      message: 'Scores retrieved.',
      data: { scores: scoreDoc ? scoreDoc.scores : [] },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to retrieve scores.',
      data: null,
    });
  }
};

/**
 * PUT /api/scores/:userId/:scoreId
 * Admin: edit a specific user's score entry.
 */
const adminEditScore = async (req, res) => {
  try {
    const { userId, scoreId } = req.params;
    const { value, date } = req.body;

    if (value === undefined || value < 1 || value > 45) {
      return res.status(400).json({
        success: false,
        message: 'Score value must be between 1 and 45.',
        data: null,
      });
    }

    const scoreDoc = await scoreManager.updateScore(userId, scoreId, value, date ? new Date(date) : undefined);

    if (!scoreDoc) {
      return res.status(404).json({
        success: false,
        message: 'Score entry not found.',
        data: null,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Score updated successfully.',
      data: { scores: scoreDoc.scores },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update score.',
      data: null,
    });
  }
};

module.exports = { submitScore, getMyScores, adminEditScore };
