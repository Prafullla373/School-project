const mongoose = require('mongoose');

const activityAssignmentSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    activityId: { type: mongoose.Schema.Types.ObjectId, ref: 'Activity', index: true },
    worksheetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Worksheet', index: true },
    assignedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    dueDate: { type: Date, default: null, index: true },
    isCompleted: { type: Boolean, default: false, index: true },
    completedAt: { type: Date, default: null, index: true },
    priority: { type: String, default: 'normal', trim: true, maxlength: 20, index: true },
    notes: { type: String, default: '', trim: true, maxlength: 1000 },
    assignedAt: { type: Date, default: Date.now, index: true },
    // ── Performance data (populated on completion) ──
    accuracy: { type: Number, default: null, min: 0, max: 100 },
    starsEarned: { type: Number, default: null, min: 0, max: 3 },
    timeTaken: { type: Number, default: null, min: 0 },
    score: { type: Number, default: null, min: 0 },
    cognitiveSkillPracticed: { type: String, default: '', trim: true, maxlength: 80 }
  },
  { timestamps: false }
);

activityAssignmentSchema.index({ studentId: 1, activityId: 1, isCompleted: 1 });

module.exports = mongoose.model('ActivityAssignment', activityAssignmentSchema);
