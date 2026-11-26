const express = require('express');
const router = express.Router();
const {
  getStudentDashboard,
  updateStudentProfile,
  seedStudentDemoData,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

// All routes protected & restricted to student role
router.use(protect, authorizeRoles('student'));

router.get('/dashboard', getStudentDashboard);
router.put('/profile', updateStudentProfile);
router.post('/seed-demo', seedStudentDemoData);

module.exports = router;
