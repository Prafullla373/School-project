const mongoose = require('mongoose');
const { Schema } = mongoose;

const FeedbackReplySchema = new Schema({
  feedbackId: { type: Schema.Types.ObjectId, ref: 'Feedback', required: true, index: true },
  senderId:   { type: Schema.Types.ObjectId, ref: 'User', required: true },
  replyText:  { type: String, required: true },
  isRead:     { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('FeedbackReply', FeedbackReplySchema);
