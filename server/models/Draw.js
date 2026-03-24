const mongoose = require('mongoose');

const drawResultSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    matchedNumbers: {
      type: [Number],
      default: [],
    },
    matchCount: {
      type: Number,
      required: true,
    },
    tier: {
      type: String,
      enum: ['5-match', '4-match', '3-match', null],
      default: null,
    },
    prizeAmount: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

const drawSchema = new mongoose.Schema(
  {
    month: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    year: {
      type: Number,
      required: true,
    },
    mode: {
      type: String,
      enum: ['random', 'algorithmic'],
      required: true,
    },
    drawnNumbers: {
      type: [Number],
      validate: {
        validator: (arr) => arr.length === 5,
        message: 'Exactly 5 numbers must be drawn',
      },
    },
    status: {
      type: String,
      enum: ['draft', 'published'],
      default: 'draft',
    },
    results: [drawResultSchema],
    prizePool: {
      total: { type: Number, default: 0 },
      fiveMatch: { type: Number, default: 0 },
      fourMatch: { type: Number, default: 0 },
      threeMatch: { type: Number, default: 0 },
      jackpotRolloverUsed: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

// Compound index to prevent duplicate draws for same month/year
drawSchema.index({ month: 1, year: 1 }, { unique: true });

module.exports = mongoose.model('Draw', drawSchema);
