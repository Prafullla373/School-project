const mongoose = require('mongoose');

const parentMessageSchema = new mongoose.Schema(
  {
    teacherId:  { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    parentId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    studentId:  { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true, index: true },
    senderRole: { type: String, enum: ['teacher', 'parent'], default: 'teacher', index: true },
    subject:    { type: String, trim: true, default: '' },
    message:    { type: String, required: true, trim: true, maxlength: 5000 },
    type:       { type: String, enum: ['general', 'alert', 'reminder', 'appreciation', 'concern'], default: 'general' },
    priority:   { type: String, enum: ['normal', 'high', 'urgent'], default: 'normal' },
    isRead:     { type: Boolean, default: false },
    readAt:     { type: Date, default: null },
  },
  { timestamps: true }
);

parentMessageSchema.index({ parentId: 1, createdAt: -1 });
parentMessageSchema.index({ teacherId: 1, createdAt: -1 });

module.exports = mongoose.model('ParentMessage', parentMessageSchema);
