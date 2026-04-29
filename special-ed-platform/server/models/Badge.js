const mongoose = require('mongoose');

const badgeSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true, maxlength: 80 },
    description: { type: String, required: true, trim: true, maxlength: 500 },
    iconUrl: { type: String, default: '' },
    criteria: { type: mongoose.Schema.Types.Mixed, default: {} },
    badgeType: {
      type: String,
      enum: ['accuracy', 'streak', 'completion', 'milestone', 'special'],
      required: true,
      index: true
    },
    pointsRequired: { type: Number, default: 0, min: 0 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Badge', badgeSchema);

