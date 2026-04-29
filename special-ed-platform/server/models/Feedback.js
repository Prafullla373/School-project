const mongoose = require('mongoose');
const { Schema } = mongoose;

const FeedbackSchema = new Schema({
  teacherId:    { type: Schema.Types.ObjectId, ref: 'User',     required: true, index: true },
  studentId:    { type: Schema.Types.ObjectId, ref: 'Student',  required: true, index: true },
  progressId:   { type: Schema.Types.ObjectId, ref: 'Progress', default: null },
  activityId:   { type: Schema.Types.ObjectId, ref: 'Activity', default: null },
  worksheetId:  { type: Schema.Types.ObjectId, ref: 'Worksheet',default: null },

  assignedWorksheetId: { type: Schema.Types.ObjectId, ref: 'Worksheet', default: null },

  feedbackType: { type: String, enum: ['positive','needsImprovement','excellent','completed'], default: 'positive' },
  subject: { type: String, enum: ['Writing','Reading','Math','Cognitive','Creative','MotorSkills','General'], default: 'General' },
  feedbackText:           { type: String, required: true, trim: true },
  improvementSuggestions: [{ type: String, trim: true }],
  behavioralNotes:        { type: String, trim: true, default: '' },
  cognitiveRating:        { type: Number, min: 1, max: 5, default: 3 },
  emojiRating:            { type: String, enum: ['great','okay','needs-help'], default: 'okay' },

  skillProgress: [{ skillName: String, previousScore: Number, currentScore: Number }],
  actionItems: [{ text: { type: String }, activityId: { type: Schema.Types.ObjectId, ref: 'Activity', default: null }, worksheetId: { type: Schema.Types.ObjectId, ref: 'Worksheet', default: null } }],
  audioUrl: { type: String, default: null },

  autoPerformance: {
    score:     { type: Number, default: null },
    level:     { type: String, enum: ['beginner','medium','advanced', null], default: null },
    label:     { type: String, default: null },
    breakdown: { correctPct: Number, speedScore: Number, attemptScore: Number, accuracyScore: Number },
  },
  teacherAdjustedLevel: { type: String, enum: ['beginner','medium','advanced', null], default: null },
  finalLevel:           { type: String, enum: ['beginner','medium','advanced', null], default: null },
  levelAccepted:        { type: Boolean, default: false },

  reactions: { thumbsUp: { type: Number, default: 0 }, smile: { type: Number, default: 0 }, star: { type: Number, default: 0 }, heart: { type: Number, default: 0 } },
  studentReactions:      [{ userId: { type: Schema.Types.ObjectId, ref: 'User' }, reactionType: String }],
  isUnderstood:          { type: Boolean, default: false },
  isRead:                { type: Boolean, default: false },
  hasUnreadStudentReply: { type: Boolean, default: false },
  badgeAwarded:          { type: String, default: null },
}, { timestamps: true });

FeedbackSchema.index({ studentId: 1, createdAt: -1 });
FeedbackSchema.index({ teacherId: 1, studentId: 1 });

FeedbackSchema.virtual('resolvedLevel').get(function () {
  return this.teacherAdjustedLevel ?? this.autoPerformance?.level ?? null;
});

module.exports = mongoose.model('Feedback', FeedbackSchema);
