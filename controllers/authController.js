const User = require('../models/User');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

const PermissionRequest = require('../models/PermissionRequest');

// Helper: generate JWT and set cookie
const sendTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRY || '7d',
  });

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  res.cookie('token', token, cookieOptions);

  user.password = undefined;

  res.status(statusCode).json({
    success: true,
    message: statusCode === 201 ? 'Registration successful' : 'Login successful',
    data: { user, token },
  });
};

// @POST /api/v1/auth/register
exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role, clubName, professorTitle, department, rollNumber, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email and password are required.' });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Email already registered.' });
    }

    const user = new User({
      name, email, password, role: role || 'STUDENT',
      clubName: clubName || '',
      professorTitle: professorTitle || '',
      department: department || '',
      rollNumber: rollNumber || '',
      phone: phone || '',
    });

    // Send verification email
    const token = user.generateVerificationToken();
    await user.save();

    // Dynamically append new professor to existing pending requests
    if (user.role === 'PROFESSOR') {
      try {
        const pendingRequests = await PermissionRequest.find({ overallStatus: { $in: ['SUBMITTED', 'UNDER_REVIEW'] } });
        for (const req of pendingRequests) {
          const exists = req.signatures.some(sig => sig.professor.toString() === user._id.toString());
          if (!exists) {
            req.signatures.push({
              professor: user._id,
              professorName: user.name,
              professorTitle: user.professorTitle || 'Professor',
              status: 'PENDING',
            });
            await req.save();
          }
        }
      } catch (err) {
        console.error('⚠️ Failed to append new professor to signatures:', err.message);
      }
    }

    const verifyUrl = `${process.env.FRONTEND_URL}/verify/${token}`;
    await sendEmail({
      to: user.email,
      subject: 'Verify Your EventMS Account',
      html: `<h2>Welcome to EventMS!</h2><p>Click below to verify your account:</p><a href="${verifyUrl}" style="padding:10px 20px;background:#6366f1;color:white;border-radius:5px;text-decoration:none">Verify Account</a>`,
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// @POST /api/v1/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// @POST /api/v1/auth/logout
exports.logout = (req, res) => {
  res.cookie('token', '', { maxAge: 0, httpOnly: true });
  res.status(200).json({ success: true, message: 'Logged out successfully.' });
};

// @GET /api/v1/auth/me
exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: { user } });
  } catch (err) {
    next(err);
  }
};

// @GET /api/v1/auth/verify/:token
exports.verifyAccount = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      verificationToken: hashedToken,
      verificationTokenExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired verification token.' });
    }

    user.isVerified = true;
    user.verificationToken = undefined;
    user.verificationTokenExpiry = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Account verified successfully.' });
  } catch (err) {
    next(err);
  }
};

// @POST /api/v1/auth/forgot-password
exports.forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email });
    if (!user) {
      return res.status(404).json({ success: false, message: 'No user with that email.' });
    }

    const token = user.generateResetPasswordToken();
    await user.save();

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${token}`;
    await sendEmail({
      to: user.email,
      subject: 'EventMS Password Reset',
      html: `<p>You requested a password reset. Click below (valid 15 mins):</p><a href="${resetUrl}">Reset Password</a>`,
    });

    res.status(200).json({ success: true, message: 'Reset email sent.' });
  } catch (err) {
    next(err);
  }
};

// @PUT /api/v1/auth/reset-password/:token
exports.resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ success: false, message: 'Invalid or expired token.' });
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpiry = undefined;
    await user.save();

    res.status(200).json({ success: true, message: 'Password reset successful.' });
  } catch (err) {
    next(err);
  }
};
