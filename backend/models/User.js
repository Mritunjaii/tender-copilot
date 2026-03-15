const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    company_name: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    gstin: {
      type: String,
      required: [true, 'GSTIN is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      minlength: 6,
      select: false, // never returned in queries by default
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    company_type: {
      type: String,
      enum: ['Private Limited', 'Public Limited', 'LLP', 'Partnership', 'Proprietorship', 'OPC', 'Government', 'NGO', 'Other'],
      default: 'Private Limited',
    },
    sector: {
      type: [String],
      default: [],
    },
    experience_years: {
      type: Number,
      default: 0,
      min: 0,
    },
    annual_turnover_crore: {
      type: Number,
      default: 0,
      min: 0,
    },
    certifications: {
      type: [String],
      default: [],
    },
    services: {
      type: [String],
      default: [],
    },
    business_activities: {
      type: [String],
      default: [],
    },
    location: {
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      country: { type: String, trim: true, default: 'India' },
    },
    previous_projects: [
      {
        project_name: String,
        client: String,
        value_crore: Number,
        year: Number,
        sector: String,
      },
    ],
    gst_verified: {
      type: Boolean,
      default: false,
    },
    gst_data: {
      status: String,
      registration_date: String,
      trade_name: String,
      address: String,
    },
    phone: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' },
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
