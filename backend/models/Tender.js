const mongoose = require('mongoose');
const { v4: uuidv4 } = require('uuid');

const tenderSchema = new mongoose.Schema(
  {
    tender_id: {
      type: String,
      default: () => `TND-${uuidv4().split('-')[0].toUpperCase()}`,
      unique: true,
    },
    title: {
      type: String,
      required: [true, 'Tender title is required'],
      trim: true,
    },
    organization: {
      type: String,
      required: [true, 'Organization is required'],
      trim: true,
    },
    sector: {
      type: String,
      required: [true, 'Sector is required'],
    },
    location: {
      city: String,
      state: String,
      country: { type: String, default: 'India' },
    },
    estimated_value: {
      type: Number,
      default: 0,
    },
    estimated_value_display: {
      type: String,
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    document_url: {
      type: String,
      trim: true,
    },
    cloudinary_public_id: {
      type: String,
      default: null,
    },
    eligibility: {
      type: [String],
      default: [],
    },
    // Raw eligibility paragraph extracted by OCR
    eligibility_text: {
      type: String,
      default: '',
    },
    source: {
      type: String,
      default: 'Manual',
    },
    status: {
      type: String,
      enum: ['Active', 'Closed', 'Upcoming', 'Cancelled'],
      default: 'Active',
    },
    parsed_requirements: {
      experience_required: { type: Number, default: 0 },
      certifications_required: { type: [String], default: [] },
      min_turnover: { type: Number, default: 0 },
      sector: { type: String },
      mandatory_conditions: { type: [String], default: [] },
      raw_text: { type: String },
    },
    ocr_processed: {
      type: Boolean,
      default: false,
    },
    ai_summary_html: {
      type: String,
      default: null,
    },
    ai_processed: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
    },
    tags: {
      type: [String],
      default: [],
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Index for fast search
tenderSchema.index({ sector: 1, status: 1 });
tenderSchema.index({ deadline: 1 });
tenderSchema.index({ title: 'text', organization: 'text', description: 'text' });

module.exports = mongoose.model('Tender', tenderSchema);
