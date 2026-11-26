const express = require('express');
const router = express.Router();
const {
  getComplaints,
  getMaintenanceStaff,
  createComplaint,
  assignMaintenanceStaff,
  updateComplaintStatus,
} = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

// View complaints (scoped by role)
router.get('/', getComplaints);

// Admin: list maintenance staff for assignment
router.get('/staff', authorizeRoles('admin'), getMaintenanceStaff);

// Student & Admin: register complaint
router.post('/', authorizeRoles('student', 'admin'), createComplaint);

// Admin: assign maintenance staff
router.put('/:id/assign', authorizeRoles('admin'), assignMaintenanceStaff);

// Admin & Maintenance: update status / resolve
router.put(
  '/:id/status',
  authorizeRoles('admin', 'maintenance'),
  updateComplaintStatus
);

module.exports = router;
