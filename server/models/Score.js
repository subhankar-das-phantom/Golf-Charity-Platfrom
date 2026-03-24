const mongoose = require('mongoose');

const scoreEntrySchema = new mongoose.Schema(
  {
    value: {
      type: Number,
      required: true,
      min: 1,
      max: 45,
    },
    date: {
      type: Date,
      required: true,
      default: Date.now,
    },
  },
  { _id: true }
);

const scoreSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    scores: {
      type: [scoreEntrySchema],
      validate: {
        validator: (arr) => arr.length <= 5,
        message: 'Cannot have more than 5 scores',
      },
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Score', scoreSchema);
