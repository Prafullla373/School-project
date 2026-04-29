const mongoose = require('mongoose');

const refreshTokenBlacklistSchema = new mongoose.Schema(
  {
    jti: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    expiresAt: { type: Date, required: true }
  },
  { timestamps: true }
);

// Auto-delete after expiration
refreshTokenBlacklistSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model('RefreshTokenBlacklist', refreshTokenBlacklistSchema);

