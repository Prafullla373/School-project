const mongoose = require('mongoose');
const { DIFFICULTY_LEVELS } = require('../utils/constants');

const progressSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    activityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', default: null, index: true },
    worksheetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Worksheet', default: null, index: true },
    attemptNumber: { type: Number, default: 1, min: 1, max: 100 },
    accuracy: { type: Number, required: true, min: 0, max: 100 },
    timeTaken: { type: Number, required: true, min: 0, max: 24 * 60 * 60 },
    hintsUsed: { type: Number, default: 0, min: 0, max: 3 },
    completionRate: { type: Number, required: true, min: 0, max: 100 },
    starsEarned: { type: Number, required: true, min: 0, max: 3 },
    difficultyLevel: { type: String, enum: DIFFICULTY_LEVELS, required: true },
    cognitiveSkillPracticed: { type: String, required: true, trim: true, maxlength: 80 },
    sessionDate: { type: Date, default: Date.now, index: true },
    teacherReviewed: { type: Boolean, default: false }
  },
  { timestamps: false }
);

progressSchema.pre('validate', function validateLinks(next) {
  if (!this.activityId && !this.worksheetId) {
    return next(new Error('Progress must reference activityId or worksheetId'));
  }
  if (this.activityId && this.worksheetId) {
    return next(new Error('Progress cannot reference both activityId and worksheetId'));
  }
  return next();
});

progressSchema.index({ studentId: 1, sessionDate: -1 });

module.exports = mongoose.model('Progress', progressSchema);

