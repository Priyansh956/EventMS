const express = require('express');
const {
  getAllVenues,
  getVenueById,
  createVenue,
  updateVenue,
  deleteVenue,
} = require('../controllers/venueController');
const { isLoggedIn, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

// Publicly view venues
router.get('/', getAllVenues);
router.get('/:id', getVenueById);

// Protected routes (Professor-only or Admin-only management)
router.use(isLoggedIn);
router.post('/', authorizeRoles('PROFESSOR'), createVenue);
router.put('/:id', authorizeRoles('PROFESSOR'), updateVenue);
router.delete('/:id', authorizeRoles('PROFESSOR'), deleteVenue);

module.exports = router;
