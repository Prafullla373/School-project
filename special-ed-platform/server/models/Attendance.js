const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema(
  {
    studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    teacherId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    date: { type: String, required: true, index: true }, // Format YYYY-MM-DD to avoid timezone shifts
    status: { type: String, enum: ['Present', 'Absent', 'Late', 'Excused'], required: true },
    remarks: { type: String, default: '', trim: true, maxlength: 500 }
  },
  { timestamps: true }
);

// Compound index to ensure one unique attendance record per student per day
attendanceSchema.index({ studentId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', attendanceSchema);
