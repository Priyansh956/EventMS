const express = require('express');
const {
  getAllEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
  registerForEvent,
  unregisterFromEvent,
  getMyEvents,
  getRegisteredEvents,
  publishEvent,
} = require('../controllers/eventController');
const { isLoggedIn, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Public routes
router.get('/', getAllEvents);

// Protected static routes (defined before /:id)
router.get('/my-events', isLoggedIn, authorizeRoles('CLUB_HEAD'), getMyEvents);
router.get('/registered', isLoggedIn, authorizeRoles('STUDENT'), getRegisteredEvents);

// Public dynamic routes
router.get('/:id', getEventById);

// Protected routes
router.use(isLoggedIn);

router.post('/', authorizeRoles('CLUB_HEAD'), createEvent);
router.post('/:id/register', authorizeRoles('STUDENT'), registerForEvent);
router.delete('/:id/register', authorizeRoles('STUDENT'), unregisterFromEvent);

router.patch('/:id/publish', authorizeRoles('PROFESSOR'), publishEvent);

router.route('/:id')
  .put(authorizeRoles('CLUB_HEAD'), updateEvent)
  .delete(authorizeRoles('CLUB_HEAD'), deleteEvent);

module.exports = router;
