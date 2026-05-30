const User = require('../models/User');

exports.getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id || req.user._id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.status(200).json({ success: true, data: { user } });
  } catch (err) { next(err); }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, department, rollNumber } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, department, rollNumber },
      { new: true, runValidators: true }
    );
    res.status(200).json({ success: true, data: { user } });
  } catch (err) { next(err); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const { oldPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(oldPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    user.password = newPassword;
    await user.save();
    res.status(200).json({ success: true, message: 'Password changed successfully.' });
  } catch (err) { next(err); }
};

// Get all club heads (for professors to message)
exports.getClubHeads = async (req, res, next) => {
  try {
    const clubHeads = await User.find({ role: 'CLUB_HEAD' }).select('name email clubName avatar');
    res.status(200).json({ success: true, data: { clubHeads } });
  } catch (err) { next(err); }
};
