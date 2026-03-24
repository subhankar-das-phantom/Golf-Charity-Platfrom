const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    subscriptionStatus: {
      type: String,
      enum: ['none', 'active', 'cancelled', 'lapsed'],
      default: 'none',
    },
    subscriptionPlan: {
      type: String,
      enum: ['monthly', 'yearly', null],
      default: null,
    },

    selectedCharity: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Charity',
      required: [true, 'Charity selection is required'],
    },
    charityContributionPercent: {
      type: Number,
      min: 10,
      max: 100,
      default: 10,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
