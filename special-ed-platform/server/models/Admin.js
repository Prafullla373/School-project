const mongoose = require('mongoose');
const { ADMIN_ROLE_TYPES } = require('../utils/constants');

const adminSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    adminId: { type: String, trim: true, default: '', index: true },
    roleType: { type: String, enum: [...ADMIN_ROLE_TYPES, ''], default: 'admin' },
    designation: { type: String, trim: true, default: '' },
    schoolName: { type: String, trim: true, default: '' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Admin', adminSchema);
