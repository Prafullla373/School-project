const mongoose = require('mongoose');

const studentBadgeSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    badgeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Badge', required: true, index: true },
    earnedAt: { type: Date, default: Date.now, index: true },
    note: { type: String, default: '', trim: true, maxlength: 500 }
  },
  { timestamps: false }
);

studentBadgeSchema.index({ studentId: 1, badgeId: 1 }, { unique: true });

module.exports = mongoose.model('StudentBadge', studentBadgeSchema);

