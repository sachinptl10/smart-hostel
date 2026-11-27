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
const { uploadComplaintPhoto } = require('../middleware/uploadMiddleware');

router.use(protect);

// Upload complaint photo (returns clean /uploads/complaints/<filename> URL)
router.post(
  '/upload',
  authorizeRoles('student', 'admin'),
  uploadComplaintPhoto.single('photo'),
  (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No photo file provided',
      });
    }
    return res.status(201).json({
      success: true,
      url: `/uploads/complaints/${req.file.filename}`,
    });
  }
);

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
