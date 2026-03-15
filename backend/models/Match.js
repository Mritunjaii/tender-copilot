const mongoose = require('mongoose');

const matchSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    tender_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tender',
      required: true,
    },
    score: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    recommendation: {
      type: String,
      enum: ['Highly Eligible', 'Partially Eligible', 'Not Eligible'],
      required: true,
    },
    analysis_html: {
      type: String,
    },
    score_breakdown: {
      sector_match: { type: Number, default: 0 },
      experience_match: { type: Number, default: 0 },
      turnover_match: { type: Number, default: 0 },
      certification_match: { type: Number, default: 0 },
      mandatory_conditions: { type: Number, default: 0 },
    },
    reasons: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Compound index for user-tender pair
matchSchema.index({ user_id: 1, tender_id: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);
