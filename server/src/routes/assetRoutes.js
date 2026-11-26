const express = require('express');
const router = express.Router();
const {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  addRepairRecord,
  registerReplacement,
  seedAssetsData,
} = require('../controllers/assetController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.use(protect);

// Students (read-only scoped to own room), Admin, and Maintenance can view assets
router.get('/', getAssets);
router.get('/:id', getAssetById);

// Admin-only create, update, replace, seed
router.post('/', authorizeRoles('admin'), createAsset);
router.post('/seed', authorizeRoles('admin'), seedAssetsData);
router.put('/:id', authorizeRoles('admin'), updateAsset);
router.post('/:id/replace', authorizeRoles('admin'), registerReplacement);

// Admin & Maintenance can log repair records
router.post('/:id/repair', authorizeRoles('admin', 'maintenance'), addRepairRecord);

module.exports = router;
