const mongoose = require('mongoose');
const { emitNotificationToUser } = require('../realtime/socketServer');

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    message: { type: String, required: true, trim: true, maxlength: 1000 },
    type: { type: String, default: 'info', trim: true, maxlength: 40, index: true },
    isRead: { type: Boolean, default: false, index: true },
    isBannerDismissed: { type: Boolean, default: false, index: true },
    bannerVisibleUntil: { type: Date, default: null, index: true },
    createdAt: { type: Date, default: Date.now, index: true }
  },
  { timestamps: false }
);

// Auto-set bannerVisibleUntil for types that should show as a banner
const BANNER_TYPES = ['feedback', 'assignment', 'announcement', 'parent-message', 'achievement', 'encouragement', 'mood_alert'];
notificationSchema.pre('save', function preSave(next) {
  if (this.isNew && !this.bannerVisibleUntil && BANNER_TYPES.includes(this.type)) {
    this.bannerVisibleUntil = new Date(Date.now() + 10000); // 10 seconds
  }
  next();
});

// For insertMany, Mongoose doesn't run pre-save hooks, so we use a static helper
notificationSchema.statics.insertManyWithBanner = async function(docs) {
  const now = Date.now();
  docs.forEach(d => {
    if (!d.bannerVisibleUntil && BANNER_TYPES.includes(d.type)) {
      d.bannerVisibleUntil = new Date(now + 10000);
    }
  });
  return this.insertMany(docs);
};

notificationSchema.post('save', function postSave(doc) {
  emitNotificationToUser(doc.userId, {
    notificationId: String(doc._id),
    type: doc.type,
    createdAt: doc.createdAt
  });
});

notificationSchema.post('insertMany', function postInsertMany(docs) {
  docs.forEach((doc) => {
    emitNotificationToUser(doc.userId, {
      notificationId: String(doc._id),
      type: doc.type,
      createdAt: doc.createdAt
    });
  });
});

module.exports = mongoose.model('Notification', notificationSchema);

