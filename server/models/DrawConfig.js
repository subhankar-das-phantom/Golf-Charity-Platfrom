const mongoose = require('mongoose');

const drawConfigSchema = new mongoose.Schema(
  {
    jackpotRollover: {
      type: Number,
      default: 0,
    },
    lastDrawMonth: {
      type: Number,
      default: null,
    },
    lastDrawYear: {
      type: Number,
      default: null,
    },
  },
  { timestamps: true }
);

/**
 * Get the singleton DrawConfig document. Creates one if it doesn't exist.
 */
drawConfigSchema.statics.getConfig = async function () {
  let config = await this.findOne();
  if (!config) {
    config = await this.create({});
  }
  return config;
};

module.exports = mongoose.model('DrawConfig', drawConfigSchema);
