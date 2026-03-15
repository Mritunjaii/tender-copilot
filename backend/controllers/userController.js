const User = require('../models/User');
const { verifyGST } = require('../services/gstService');

/**
 * @desc   Create / register a new company profile
 * @route  POST /api/users
 */
const createUser = async (req, res) => {
  try {
    const existing = await User.findOne({ gstin: req.body.gstin?.toUpperCase() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'A company with this GSTIN already exists. Use PUT to update.',
      });
    }

    const user = new User(req.body);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'Company profile created successfully',
      data: user,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get all users
 * @route  GET /api/users
 */
const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().sort({ created_at: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Get single user by ID
 * @route  GET /api/users/:id
 */
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, data: user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Update company profile
 * @route  PUT /api/users/:id
 */
const updateUser = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, message: 'Profile updated successfully', data: user });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Delete user
 * @route  DELETE /api/users/:id
 */
const deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * @desc   Verify GST and update user profile
 * @route  POST /api/users/:id/verify-gst
 */
const verifyUserGST = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const gstResult = await verifyGST(user.gstin);

    if (gstResult.success && gstResult.verified) {
      user.gst_verified = true;
      user.gst_data = {
        status: gstResult.data.gst_status,
        registration_date: gstResult.data.registration_date,
        trade_name: gstResult.data.trade_name,
        address: gstResult.data.address,
      };
      if (
        gstResult.data.business_activities &&
        gstResult.data.business_activities.length > 0
      ) {
        user.business_activities = gstResult.data.business_activities;
      }
      if (gstResult.data.company_name && !user.company_name) {
        user.company_name = gstResult.data.company_name;
      }
      await user.save();
    }

    res.json({
      success: true,
      message: gstResult.message,
      gst_verified: gstResult.verified,
      gst_data: gstResult.data,
      profile: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  verifyUserGST,
};
