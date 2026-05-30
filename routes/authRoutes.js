const express = require('express');
const {
  register,
  login,
  logout,
  getMe,
  verifyAccount,
  forgotPassword,
  resetPassword,
} = require('../controllers/authController');
const { isLoggedIn } = require('../middleware/auth');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.post('/logout', logout);
router.get('/me', isLoggedIn, getMe);
router.get('/verify/:token', verifyAccount);
router.post('/forgot-password', forgotPassword);
router.put('/reset-password/:token', resetPassword);

module.exports = router;
