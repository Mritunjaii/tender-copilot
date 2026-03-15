const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { verifyGST } = require('../services/gstService');

const JWT_SECRET  = process.env.JWT_SECRET  || 'tender_intelligence_secret_key';
const JWT_EXPIRES = process.env.JWT_EXPIRES || '7d';

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: JWT_EXPIRES });

/**
 * @desc   Register a new company/user
 * @route  POST /api/auth/register
 */
const register = async (req, res) => {
  try {
    const {
      company_name, email, password, gstin,
      company_type, sector, experience_years,
      annual_turnover_crore, certifications,
      location, phone,
    } = req.body;

    if (!company_name || !email || !password || !gstin) {
      return res.status(400).json({
        success: false,
        message: 'company_name, email, password, and gstin are required',
      });
    }

    const existingEmail = await User.findOne({ email: email.toLowerCase() });
    if (existingEmail) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }
    const existingGSTIN = await User.findOne({ gstin: gstin.toUpperCase() });
    if (existingGSTIN) {
      return res.status(400).json({ success: false, message: 'GSTIN already registered' });
    }

    const user = new User({
      company_name,
      email,
      password,
      gstin,
      company_type: company_type || 'Private Limited',
      sector:                 Array.isArray(sector) ? sector : (sector ? [sector] : []),
      experience_years:       Number(experience_years) || 0,
      annual_turnover_crore:  Number(annual_turnover_crore) || 0,
      certifications:         Array.isArray(certifications) ? certifications : [],
      location:               location || {},
      phone:                  phone || '',
    });

    await user.save();

    // Auto-verify GST after registration (non-blocking)
    verifyGST(gstin)
      .then(async (gstResult) => {
        if (gstResult.success && gstResult.verified) {
          await User.findByIdAndUpdate(user._id, {
            gst_verified: true,
            gst_data: {
              status:            gstResult.data.gst_status,
              registration_date: gstResult.data.registration_date,
              trade_name:        gstResult.data.trade_name,
              address:           gstResult.data.address,
            },
            ...(gstResult.data.business_activities?.length && {
              business_activities: gstResult.data.business_activities,
            }),
          });
        }
      })
      .catch((err) => console.error('Background GST verify error:', err.message));

    const token = signToken(user._id);

    // Return user without password
    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: userObj,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Login
 * @route  POST /api/auth/login
 */
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user || !user.password) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signToken(user._id);

    const userObj = user.toObject();
    delete userObj.password;

    res.json({
      success: true,
      message: 'Login successful',
      token,
      user: userObj,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get current logged-in user
 * @route  GET /api/auth/me
 */
const getMe = async (req, res) => {
  res.json({ success: true, user: req.user });
};

module.exports = { register, login, getMe };
