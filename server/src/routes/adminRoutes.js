const express = require('express');
const router = express.Router();
const {
  getAdminDashboard,
  getMonthlyReport,
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect, authorizeRoles('admin'));

router.get('/dashboard', getAdminDashboard);
router.get('/reports', getMonthlyReport);

module.exports = router;
