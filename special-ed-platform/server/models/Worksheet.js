const mongoose = require('mongoose');
const { AGE_GROUPS, DIFFICULTY_LEVELS, WORKSHEET_CATEGORIES } = require('../utils/constants');

const worksheetSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 3, maxlength: 140 },
    description: { type: String, default: '', trim: true, maxlength: 3000 },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileType: { type: String, required: true, index: true },
    fileUrl: { type: String, default: '', trim: true },
    thumbnailUrl: { type: String, default: '' },
    ageGroup: { type: String, required: true, index: true },
    category: { type: String, required: true, trim: true, index: true },
    difficultyLevel: { type: String, required: true, index: true },
    weeklyAssignment: { type: Boolean, default: false, index: true },
    monthlyAssignment: { type: Boolean, default: false, index: true },
    isApproved: { type: Boolean, default: true, index: true },
    assignedTo: { type: [mongoose.Schema.Types.ObjectId], ref: 'Student', default: [] },
    completedBy: [{
      studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', index: true },
      completedAt: { type: Date, default: Date.now }
    }],
    // AI-Generated worksheet fields
    aiGenerated: { type: Boolean, default: false, index: true },
    aiContent: { type: mongoose.Schema.Types.Mixed, default: null },
    aiPrompt: { type: String, default: '' },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

module.exports = mongoose.model('Worksheet', worksheetSchema);


