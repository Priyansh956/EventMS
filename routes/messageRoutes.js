const express = require('express');
const {
  sendMessage,
  getInbox,
  getSent,
  getMessageById,
  deleteMessage,
  getUnreadCount,
  getProfessors,
} = require('../controllers/messageController');
const { isLoggedIn, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(isLoggedIn);

router.post('/', sendMessage);
router.get('/inbox', getInbox);
router.get('/sent', getSent);
router.get('/unread-count', getUnreadCount);
router.get('/professors', authorizeRoles('CLUB_HEAD'), getProfessors);
router.get('/:id', getMessageById);
router.delete('/:id', deleteMessage);

module.exports = router;
