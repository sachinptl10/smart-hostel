const express = require('express');
const router = express.Router();
const {
  getRooms,
  getStudentsForAllocation,
  createRoom,
  updateRoom,
  allocateRoom,
  deallocateRoom,
  seedRoomsData,
  getSwapRequests,
  createSwapRequest,
  reviewSwapRequest,
} = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

// Read available/all rooms (Admin, Student, Maintenance)
router.get('/', getRooms);

// Room swap / change request workflow
router.get('/swap-requests', getSwapRequests);
router.post('/swap-requests', authorizeRoles('student', 'admin'), createSwapRequest);
router.put('/swap-requests/:id', authorizeRoles('admin'), reviewSwapRequest);

// Admin-only Room Management operations
router.get('/students', authorizeRoles('admin'), getStudentsForAllocation);
router.post('/', authorizeRoles('admin'), createRoom);
router.post('/seed', authorizeRoles('admin'), seedRoomsData);
router.put('/:id', authorizeRoles('admin'), updateRoom);
router.post('/:id/allocate', authorizeRoles('admin'), allocateRoom);
router.post('/:id/deallocate', authorizeRoles('admin'), deallocateRoom);

module.exports = router;
