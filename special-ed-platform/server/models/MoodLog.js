const mongoose = require('mongoose');

const moodLogSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    mood: { type: String, enum: ['sad', 'meh', 'okay', 'good', 'happy'], required: true },
    loggedAt: { type: Date, default: Date.now, index: true },
    notifiedTeacher: { type: Boolean, default: false }
  },
  { timestamps: false }
);

// One mood entry per student per calendar day
moodLogSchema.index({ studentId: 1, loggedAt: 1 });

module.exports = mongoose.model('MoodLog', moodLogSchema);
