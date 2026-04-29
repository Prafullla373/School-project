const mongoose = require('mongoose');

const parentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    relation: { type: String, enum: ['Father', 'Mother', 'Guardian', 'Other'], default: 'Guardian' },
    studentRollNo: { type: String, trim: true, default: '' },
    studentMobile: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Parent', parentSchema);
