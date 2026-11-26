const mongoose = require('mongoose');

const repairHistorySchema = new mongoose.Schema(
  {
    repairDate: {
      type: Date,
      default: Date.now,
    },
    issueDescription: {
      type: String,
      required: true,
      trim: true,
    },
    repairCost: {
      type: Number,
      default: 0,
    },
    repairedBy: {
      type: String,
      required: true,
      trim: true,
    },
    remarks: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: true }
);

const replacementHistorySchema = new mongoose.Schema(
  {
    oldAssetDetails: {
      assetId: String,
      itemName: String,
      purchaseDate: Date,
      condition: String,
      remarks: String,
    },
    newAssetDetails: {
      assetId: String,
      itemName: String,
      purchaseDate: Date,
      installationDate: Date,
      warranty: String,
    },
    replacementDate: {
      type: Date,
      default: Date.now,
    },
    replacementReason: {
      type: String,
      required: true,
      trim: true,
    },
    replacementCost: {
      type: Number,
      required: true,
      default: 0,
    },
    staffResponsible: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { _id: true }
);

const assetSchema = new mongoose.Schema(
  {
    assetId: {
      type: String,
      required: [true, 'Asset ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    itemName: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
    },
    category: {
      type: String,
      enum: ['Fan', 'Light', 'Table', 'Chair', 'Bed', 'Mattress', 'AC', 'Other'],
      required: [true, 'Asset category is required'],
    },
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      trim: true,
    },
    purchaseDate: {
      type: Date,
      required: [true, 'Purchase date is required'],
    },
    installationDate: {
      type: Date,
      required: [true, 'Installation date is required'],
    },
    condition: {
      type: String,
      enum: ['New', 'Good', 'Fair', 'Damaged', 'Replaced'],
      default: 'Good',
    },
    workingStatus: {
      type: String,
      enum: ['Working', 'Not Working', 'Under Repair', 'Retired'],
      default: 'Working',
    },
    warranty: {
      type: String,
      default: '1 Year Standard Warranty',
      trim: true,
    },
    repairHistory: [repairHistorySchema],
    replacementHistory: [replacementHistorySchema],
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Asset', assetSchema);
