const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    role: { type: String, required: true }, // parent, teacher, student
    content: { type: String, required: true, trim: true, minlength: 10, maxlength: 500 },
    rating: { type: Number, required: true, min: 1, max: 5 },
    isApproved: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Testimonial', testimonialSchema);
