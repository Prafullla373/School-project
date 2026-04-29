const mongoose = require('mongoose');
const { AGE_GROUPS, COGNITIVE_LEVELS, DIAGNOSIS_TYPES } = require('../utils/constants');

const studentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    rollNumber: { type: String, trim: true, default: '', index: true },
    studentMobile: { type: String, trim: true, default: '' },
    parentMobile: { type: String, trim: true, default: '', index: true },
    schoolName: { type: String, trim: true, default: '' },
    standard: { type: String, trim: true, default: '' },
    section: { type: String, trim: true, default: '' },
    age: { type: Number, min: 3, max: 25, default: null },
    ageGroup: { type: String, enum: [...AGE_GROUPS, ''], default: '', index: true },
    cognitiveLevel: { type: String, enum: [...COGNITIVE_LEVELS, ''], default: 'beginner', index: true },
    diagnosis: {
      type: [String],
      default: [],
      validate: {
        validator(arr) {
          return Array.isArray(arr) && arr.every((d) => DIAGNOSIS_TYPES.includes(d));
        },
        message: 'Invalid diagnosis value'
      }
    },
    assignedTeacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, default: null },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, default: null },
    totalStars: { type: Number, default: 0, min: 0 },
    totalBadges: { type: Number, default: 0, min: 0 },
    currentLevel: { type: Number, default: 1, min: 1, max: 5 },
    levelName: { type: String, default: 'Beginner', trim: true },
    streakDays: { type: Number, default: 0, min: 0 },
    bestStreak: { type: Number, default: 0, min: 0 },
    lastActivityDate: { type: Date, default: null },
    enrollmentDate: { type: Date, default: Date.now },
    notes: { type: String, default: '', maxlength: 2000 }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Student', studentSchema);

