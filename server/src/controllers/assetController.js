const Asset = require('../models/Asset');

/**
 * @desc    Get all assets (Students automatically scoped to their room)
 * @route   GET /api/assets
 * @access  Private
 */
const getAssets = async (req, res) => {
  try {
    const { roomNumber, category, condition, workingStatus, search } = req.query;
    const filter = {};

    // Students can only view their own room's assets
    if (req.user.role === 'student') {
      if (!req.user.roomNumber) {
        return res.status(200).json({
          success: true,
          summary: { totalAssets: 0, workingAssets: 0, damagedAssets: 0, replacedAssets: 0 },
          assets: [],
        });
      }
      filter.roomNumber = req.user.roomNumber;
    } else if (roomNumber && roomNumber !== 'All') {
      filter.roomNumber = roomNumber.trim();
    }

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (condition && condition !== 'All') {
      filter.condition = condition;
    }
    if (workingStatus && workingStatus !== 'All') {
      filter.workingStatus = workingStatus;
    }
    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [
        { assetId: regex },
        { itemName: regex },
        { roomNumber: regex },
      ];
    }

    const assets = await Asset.find(filter).sort({ roomNumber: 1, createdAt: -1 });

    // Summary stats (scoped to student's room if student, otherwise global)
    const summaryFilter =
      req.user.role === 'student' && req.user.roomNumber
        ? { roomNumber: req.user.roomNumber }
        : {};
    const allAssets = await Asset.find(summaryFilter);

    const summary = allAssets.reduce(
      (acc, item) => {
        acc.totalAssets += 1;
        if (item.workingStatus === 'Working') acc.workingAssets += 1;
        if (item.condition === 'Damaged' || item.workingStatus === 'Not Working') {
          acc.damagedAssets += 1;
        }
        if (item.condition === 'Replaced' || item.workingStatus === 'Retired') {
          acc.replacedAssets += 1;
        }
        return acc;
      },
      { totalAssets: 0, workingAssets: 0, damagedAssets: 0, replacedAssets: 0 }
    );

    return res.status(200).json({
      success: true,
      summary,
      assets,
    });
  } catch (error) {
    console.error('[AssetController.getAssets] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch assets',
    });
  }
};

/**
 * @desc    Get single asset details
 * @route   GET /api/assets/:id
 * @access  Private
 */
const getAssetById = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    if (
      req.user.role === 'student' &&
      asset.roomNumber !== req.user.roomNumber
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only view assets in your assigned room',
      });
    }

    return res.status(200).json({ success: true, asset });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch asset details',
    });
  }
};

/**
 * @desc    Create a new room asset
 * @route   POST /api/assets
 * @access  Private (Admin)
 */
const createAsset = async (req, res) => {
  try {
    const {
      assetId,
      itemName,
      category,
      roomNumber,
      purchaseDate,
      installationDate,
      condition = 'New',
      workingStatus = 'Working',
      warranty = '1 Year Standard Warranty',
    } = req.body;

    if (!assetId || !itemName || !category || !roomNumber) {
      return res.status(400).json({
        success: false,
        message: 'Asset ID, item name, category, and room number are required',
      });
    }

    const existing = await Asset.findOne({
      assetId: assetId.trim().toUpperCase(),
    });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Asset ID ${assetId.toUpperCase()} already exists`,
      });
    }

    const asset = await Asset.create({
      assetId: assetId.trim().toUpperCase(),
      itemName: itemName.trim(),
      category,
      roomNumber: roomNumber.trim(),
      purchaseDate: purchaseDate ? new Date(purchaseDate) : new Date(),
      installationDate: installationDate ? new Date(installationDate) : new Date(),
      condition,
      workingStatus,
      warranty: warranty.trim(),
    });

    return res.status(201).json({
      success: true,
      message: `Asset ${asset.assetId} added to Room ${asset.roomNumber}`,
      asset,
    });
  } catch (error) {
    console.error('[AssetController.createAsset] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create asset',
    });
  }
};

/**
 * @desc    Update asset condition / workingStatus / warranty
 * @route   PUT /api/assets/:id
 * @access  Private (Admin)
 */
const updateAsset = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    const { itemName, roomNumber, condition, workingStatus, warranty } = req.body;
    if (itemName) asset.itemName = itemName.trim();
    if (roomNumber) asset.roomNumber = roomNumber.trim();
    if (condition) asset.condition = condition;
    if (workingStatus) asset.workingStatus = workingStatus;
    if (warranty !== undefined) asset.warranty = warranty.trim();

    await asset.save();

    return res.status(200).json({
      success: true,
      message: 'Asset updated successfully',
      asset,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update asset',
    });
  }
};

/**
 * @desc    Log a repair entry in asset repairHistory
 * @route   POST /api/assets/:id/repair
 * @access  Private (Admin, Maintenance)
 */
const addRepairRecord = async (req, res) => {
  try {
    const asset = await Asset.findById(req.params.id);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    const {
      repairDate,
      issueDescription,
      repairCost = 0,
      repairedBy,
      remarks = '',
      newCondition,
      newWorkingStatus,
    } = req.body;

    if (!issueDescription || !repairedBy) {
      return res.status(400).json({
        success: false,
        message: 'Issue description and staff name (repairedBy) are required',
      });
    }

    asset.repairHistory.unshift({
      repairDate: repairDate ? new Date(repairDate) : new Date(),
      issueDescription: issueDescription.trim(),
      repairCost: Number(repairCost) || 0,
      repairedBy: repairedBy.trim(),
      remarks: remarks.trim(),
    });

    if (newCondition) asset.condition = newCondition;
    if (newWorkingStatus) asset.workingStatus = newWorkingStatus;

    await asset.save();

    return res.status(200).json({
      success: true,
      message: 'Repair history recorded',
      asset,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to record repair',
    });
  }
};

/**
 * @desc    Register a replacement for a damaged/old asset
 * @route   POST /api/assets/:id/replace
 * @access  Private (Admin)
 */
const registerReplacement = async (req, res) => {
  try {
    const oldAsset = await Asset.findById(req.params.id);
    if (!oldAsset) {
      return res.status(404).json({ success: false, message: 'Original asset not found' });
    }

    if (oldAsset.condition === 'Replaced' || oldAsset.workingStatus === 'Retired') {
      return res.status(400).json({
        success: false,
        message: 'This asset has already been replaced and retired',
      });
    }

    const {
      newAssetId,
      newItemName,
      newPurchaseDate,
      newInstallationDate,
      newWarranty = '2 Years Replacement Warranty',
      replacementDate,
      replacementReason,
      replacementCost = 0,
      staffResponsible,
      oldAssetRemarks = 'Retired due to replacement',
    } = req.body;

    if (!newAssetId || !newItemName || !replacementReason || !staffResponsible) {
      return res.status(400).json({
        success: false,
        message:
          'New Asset ID, new item name, replacement reason, and staff responsible are required',
      });
    }

    const duplicateNew = await Asset.findOne({
      assetId: newAssetId.trim().toUpperCase(),
    });
    if (duplicateNew) {
      return res.status(400).json({
        success: false,
        message: `New Asset ID ${newAssetId.toUpperCase()} already exists`,
      });
    }

    const repDate = replacementDate ? new Date(replacementDate) : new Date();
    const purchDate = newPurchaseDate ? new Date(newPurchaseDate) : repDate;
    const instDate = newInstallationDate ? new Date(newInstallationDate) : repDate;

    const replacementRecord = {
      oldAssetDetails: {
        assetId: oldAsset.assetId,
        itemName: oldAsset.itemName,
        purchaseDate: oldAsset.purchaseDate,
        condition: oldAsset.condition,
        remarks: oldAssetRemarks.trim(),
      },
      newAssetDetails: {
        assetId: newAssetId.trim().toUpperCase(),
        itemName: newItemName.trim(),
        purchaseDate: purchDate,
        installationDate: instDate,
        warranty: newWarranty.trim(),
      },
      replacementDate: repDate,
      replacementReason: replacementReason.trim(),
      replacementCost: Number(replacementCost) || 0,
      staffResponsible: staffResponsible.trim(),
    };

    // 1. Update & retire old asset
    oldAsset.condition = 'Replaced';
    oldAsset.workingStatus = 'Retired';
    oldAsset.replacementHistory.unshift(replacementRecord);
    await oldAsset.save();

    // 2. Create new active asset in the same room & category with replacement audit trail
    const newAsset = await Asset.create({
      assetId: newAssetId.trim().toUpperCase(),
      itemName: newItemName.trim(),
      category: oldAsset.category,
      roomNumber: oldAsset.roomNumber,
      purchaseDate: purchDate,
      installationDate: instDate,
      condition: 'New',
      workingStatus: 'Working',
      warranty: newWarranty.trim(),
      replacementHistory: [replacementRecord],
    });

    return res.status(201).json({
      success: true,
      message: `${oldAsset.assetId} replaced with ${newAsset.assetId}`,
      oldAsset,
      newAsset,
    });
  } catch (error) {
    console.error('[AssetController.registerReplacement] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to register asset replacement',
    });
  }
};

/**
 * @desc    Seed sample room assets (Fans, Lights, Tables, Chairs, Beds, Mattresses, AC)
 * @route   POST /api/assets/seed
 * @access  Private (Admin)
 */
const seedAssetsData = async (req, res) => {
  try {
    const now = new Date();
    const lastYear = new Date(now.getFullYear() - 1, now.getMonth(), 15);
    const twoYearsAgo = new Date(now.getFullYear() - 2, 4, 10);

    const sampleAssets = [
      {
        assetId: 'AST-FAN-104B-01',
        itemName: 'Havells Ceiling Fan 1200mm',
        category: 'Fan',
        roomNumber: '104-B',
        purchaseDate: twoYearsAgo,
        installationDate: twoYearsAgo,
        condition: 'Damaged',
        workingStatus: 'Not Working',
        warranty: '2 Years (Expired)',
        repairHistory: [
          {
            repairDate: lastYear,
            issueDescription: 'Capacitor replacement & bearing lubrication',
            repairCost: 350,
            repairedBy: 'Ramesh Kumar (Electrician)',
            remarks: 'Fixed temporarily; motor winding aging',
          },
        ],
      },
      {
        assetId: 'AST-LGT-104B-01',
        itemName: 'Philips 20W LED Tube Light',
        category: 'Light',
        roomNumber: '104-B',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '2 Years (Valid)',
      },
      {
        assetId: 'AST-TBL-104B-01',
        itemName: 'Wooden Study Table',
        category: 'Table',
        roomNumber: '104-B',
        purchaseDate: twoYearsAgo,
        installationDate: twoYearsAgo,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '5 Years Structural',
      },
      {
        assetId: 'AST-CHR-104B-01',
        itemName: 'Ergonomic Study Chair',
        category: 'Chair',
        roomNumber: '104-B',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '2 Years',
      },
      {
        assetId: 'AST-BED-104B-01',
        itemName: 'Single Steel Cot Bed',
        category: 'Bed',
        roomNumber: '104-B',
        purchaseDate: twoYearsAgo,
        installationDate: twoYearsAgo,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '5 Years',
      },
      {
        assetId: 'AST-MAT-104B-01',
        itemName: 'Coir Foam Single Mattress',
        category: 'Mattress',
        roomNumber: '104-B',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '3 Years',
      },
      {
        assetId: 'AST-AC-104B-01',
        itemName: 'LG 1.5 Ton Split AC',
        category: 'AC',
        roomNumber: '104-B',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '5 Years Compressor',
      },
      {
        assetId: 'AST-FAN-101A-01',
        itemName: 'Crompton High-Speed Fan',
        category: 'Fan',
        roomNumber: '101-A',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '2 Years',
      },
      {
        assetId: 'AST-ALM-104B-01',
        itemName: 'Godrej Interio Steel Almirah',
        category: 'Other',
        roomNumber: '104-B',
        purchaseDate: twoYearsAgo,
        installationDate: twoYearsAgo,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '5 Years Rust-Free',
      },
      {
        assetId: 'AST-CHR-101A-01',
        itemName: 'Nilkamal Freedom Study Chair',
        category: 'Chair',
        roomNumber: '101-A',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '1 Year',
      },
      {
        assetId: 'AST-MAT-102A-01',
        itemName: 'Kurlon Orthopaedic Coir Mattress',
        category: 'Mattress',
        roomNumber: '102-A',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '3 Years',
      },
      {
        assetId: 'AST-FAN-102A-01',
        itemName: 'Usha Striker 1200mm Ceiling Fan',
        category: 'Fan',
        roomNumber: '102-A',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Fair',
        workingStatus: 'Working',
        warranty: '2 Years',
      },
      {
        assetId: 'AST-AC-202B-01',
        itemName: 'Voltas 1.5 Ton 5-Star Split AC',
        category: 'AC',
        roomNumber: '202-B',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'New',
        workingStatus: 'Working',
        warranty: '5 Years Compressor',
      },
      {
        assetId: 'AST-GYZ-202B-01',
        itemName: 'Bajaj Majesty 15L Water Geyser',
        category: 'Other',
        roomNumber: '202-B',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '2 Years Tank',
      },
      {
        assetId: 'AST-LGT-201A-01',
        itemName: 'Syska 20W LED Batten Tube Light',
        category: 'Light',
        roomNumber: '201-A',
        purchaseDate: lastYear,
        installationDate: lastYear,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '2 Years',
      },
      {
        assetId: 'AST-TBL-203B-01',
        itemName: 'Sheesham Wood Hostel Study Table',
        category: 'Table',
        roomNumber: '203-B',
        purchaseDate: twoYearsAgo,
        installationDate: twoYearsAgo,
        condition: 'Damaged',
        workingStatus: 'Under Repair',
        warranty: '5 Years Structural',
      },
      {
        assetId: 'AST-BED-201A-01',
        itemName: 'Wrought Iron Single Hostel Bed',
        category: 'Bed',
        roomNumber: '201-A',
        purchaseDate: twoYearsAgo,
        installationDate: twoYearsAgo,
        condition: 'Good',
        workingStatus: 'Working',
        warranty: '5 Years',
      },
    ];

    for (const item of sampleAssets) {
      const exists = await Asset.findOne({ assetId: item.assetId });
      if (!exists) {
        await Asset.create(item);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Sample room assets seeded successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to seed assets',
    });
  }
};

module.exports = {
  getAssets,
  getAssetById,
  createAsset,
  updateAsset,
  addRepairRecord,
  registerReplacement,
  seedAssetsData,
};
