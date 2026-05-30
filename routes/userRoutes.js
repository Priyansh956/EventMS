const express = require('express');
const {
  getProfile,
  updateProfile,
  changePassword,
  getClubHeads,
} = require('../controllers/userController');
const { isLoggedIn, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(isLoggedIn);

router.put('/profile', updateProfile);
router.put('/change-password', changePassword);
router.get('/club-heads', authorizeRoles('PROFESSOR'), getClubHeads);
router.get('/profile/:id?', getProfile);

module.exports = router;
