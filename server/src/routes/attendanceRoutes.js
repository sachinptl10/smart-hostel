const express = require('express');
const router = express.Router();
const {
  getAttendanceOverview,
  markAttendance,
  createLeaveRequest,
  updateLeaveStatus,
  seedAttendanceData,
} = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

// Shared overview (role-scoped)
router.get('/', getAttendanceOverview);
router.post('/seed', seedAttendanceData);

// Student & Admin: submit leave request
router.post('/leave', authorizeRoles('student', 'admin'), createLeaveRequest);

// Admin-only: mark daily attendance & approve/reject leaves
router.post('/mark', authorizeRoles('admin'), markAttendance);
router.put('/leave/:id', authorizeRoles('admin'), updateLeaveStatus);

module.exports = router;
