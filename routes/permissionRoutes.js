const express = require('express');
const {
  createPermissionRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  signRequest,
  deletePermissionRequest,
} = require('../controllers/permissionController');
const { isLoggedIn, authorizeRoles } = require('../middleware/auth');

const router = express.Router();

router.use(isLoggedIn);

router.post('/', authorizeRoles('CLUB_HEAD'), createPermissionRequest);
router.get('/my-requests', authorizeRoles('CLUB_HEAD'), getMyRequests);
router.get('/', authorizeRoles('PROFESSOR'), getAllRequests);
router.get('/:id', getRequestById);
router.patch('/:id/sign', authorizeRoles('PROFESSOR'), signRequest);
router.delete('/:id', deletePermissionRequest);

module.exports = router;
