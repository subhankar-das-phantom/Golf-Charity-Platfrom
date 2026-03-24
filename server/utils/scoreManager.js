const Score = require('../models/Score');

/**
 * Add a score for a user. Atomic operation using findOneAndUpdate.
 * If the user has 5 scores, the oldest (by date) is evicted automatically.
 *
 * @param {string} userId - The user's ObjectId
 * @param {number} value  - Score value (1–45)
 * @param {Date}   [date] - Score date (defaults to now)
 * @returns {Object} The updated score document
 */
const addScore = async (userId, value, date = new Date()) => {
  const scoreDoc = await Score.findOneAndUpdate(
    { user: userId },
    {
      $push: {
        scores: {
          $each: [{ value, date }],
          $sort: { date: -1 },
          $slice: 5,
        },
      },
    },
    {
      new: true,
      upsert: true,        // create Score doc if it doesn't exist yet
      runValidators: true,
    }
  );

  return scoreDoc;
};

/**
 * Get all scores for a user, sorted newest first.
 *
 * @param {string} userId
 * @returns {Object|null} The score document
 */
const getScores = async (userId) => {
  return Score.findOne({ user: userId });
};

/**
 * Admin: update a specific score entry by its sub-document _id.
 *
 * @param {string} userId  - The user's ObjectId
 * @param {string} scoreId - The score entry's _id
 * @param {number} value   - New score value (1–45)
 * @param {Date}   [date]  - New date (optional)
 * @returns {Object|null} The updated score document
 */
const updateScore = async (userId, scoreId, value, date) => {
  const update = { 'scores.$.value': value };
  if (date) update['scores.$.date'] = date;

  const scoreDoc = await Score.findOneAndUpdate(
    { user: userId, 'scores._id': scoreId },
    { $set: update },
    { new: true, runValidators: true }
  );

  return scoreDoc;
};

module.exports = { addScore, getScores, updateScore };
