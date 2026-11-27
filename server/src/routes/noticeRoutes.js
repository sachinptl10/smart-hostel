const express = require('express');
const router = express.Router();
const {
  getNotices,
  createNotice,
  updateNotice,
  deleteNotice,
  markNoticeRead,
  markAllNoticesRead,
} = require('../controllers/noticeController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

// Shared read & notification acknowledgement
router.get('/', getNotices);
router.put('/read-all', markAllNoticesRead);
router.put('/:id/read', markNoticeRead);

// Admin-only CRUD
router.post('/', authorizeRoles('admin'), createNotice);
router.put('/:id', authorizeRoles('admin'), updateNotice);
router.delete('/:id', authorizeRoles('admin'), deleteNotice);

module.exports = router;
