const express = require('express');
const router = express.Router();

// Handled primarily by permissionRoutes, this serves as a placeholder to prevent server crashes
router.get('/', (req, res) => {
  res.json({ success: true, message: 'Approvals endpoint' });
});

module.exports = router;
