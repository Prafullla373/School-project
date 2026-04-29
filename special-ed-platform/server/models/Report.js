const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema(
  {
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    reportType: {
      type: String,
      enum: ['student', 'class', 'school', 'monthly', 'cognitive'],
      required: true,
      index: true
    },
    dateRange: {
      from: { type: Date, required: true },
      to: { type: Date, required: true }
    },
    data: { type: mongoose.Schema.Types.Mixed, required: true, default: {} },
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', default: null, index: true },
    generatedAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: false }
);

module.exports = mongoose.model('Report', reportSchema);

