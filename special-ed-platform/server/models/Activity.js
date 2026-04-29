const mongoose = require('mongoose');
const { AGE_GROUPS, DIFFICULTY_LEVELS, ACTIVITY_TYPES } = require('../utils/constants');

const activitySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 120 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    type: { type: String, enum: ACTIVITY_TYPES, required: true, index: true },
    ageGroup: {
      type: [String],
      required: true,
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.length > 0 && arr.every((a) => AGE_GROUPS.includes(a));
        },
        message: 'Invalid ageGroup'
      },
      index: true
    },
    difficultyLevel: { type: String, enum: DIFFICULTY_LEVELS, required: true, index: true },
    cognitiveSkills: {
      type: [String],
      default: [],
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.every((s) => typeof s === 'string' && s.trim().length > 0);
        },
        message: 'Invalid cognitiveSkills'
      }
    },
    instructions: { type: String, required: true, trim: true, maxlength: 4000 },
    thumbnailUrl: { type: String, default: '' },
    mediaUrl: { type: String, default: '' },
    interactiveConfig: { type: mongoose.Schema.Types.Mixed, default: {} }, // JSON game config
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    isApproved: { type: Boolean, default: true, index: true },
    tags: { type: [String], default: [] },
    estimatedTime: { type: Number, default: 120, min: 10, max: 3600 } // seconds
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

activitySchema.index({ title: 'text', tags: 'text', description: 'text' });

module.exports = mongoose.model('Activity', activitySchema);

