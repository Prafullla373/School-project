const mongoose = require('mongoose');

/**
 * SchoolSettings — Singleton model for school-level configuration.
 * Only ONE document ever exists (enforced by settingsId: 'default').
 * Stores branding, contact info, academic year, and theme.
 */
const schoolSettingsSchema = new mongoose.Schema(
  {
    settingsId: { type: String, default: 'default', unique: true, immutable: true },

    // ── Branding ──
    schoolName:  { type: String, trim: true, default: 'City Pride School' },
    tagline:     { type: String, trim: true, default: 'Empowering Special Learners' },
    schoolLogo:  { type: String, default: '' }, // Base64 data URI or URL
    favicon:     { type: String, default: '' },

    // ── Theme (applies globally) ──
    themeColor:  { type: String, default: '#2563eb' }, // Primary accent color

    // ── Contact ──
    contactEmail: { type: String, trim: true, default: '' },
    contactPhone: { type: String, trim: true, default: '' },
    address:      { type: String, trim: true, default: '' },
    website:      { type: String, trim: true, default: '' },

    // ── Academic ──
    academicYear: { type: String, trim: true, default: '2025-2026' },

    // ── Meta ──
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

// Static helper: always returns the singleton document (creates if missing)
schoolSettingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne({ settingsId: 'default' }).lean();
  if (!settings) {
    settings = await this.create({ settingsId: 'default' });
    settings = settings.toObject();
  }
  return settings;
};

module.exports = mongoose.model('SchoolSettings', schoolSettingsSchema);
