const express = require('express');
const router = express.Router();
const {
  getStudentDashboard,
  updateStudentProfile,
  uploadStudentPhoto,
  seedStudentDemoData,
} = require('../controllers/studentController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const { uploadProfilePhoto } = require('../middleware/uploadMiddleware');

// All routes protected & restricted to student role
router.use(protect, authorizeRoles('student'));

router.get('/dashboard', getStudentDashboard);
router.put('/profile', updateStudentProfile);
router.post('/profile/photo', uploadProfilePhoto.single('photo'), uploadStudentPhoto);
router.post('/seed-demo', seedStudentDemoData);

module.exports = router;
