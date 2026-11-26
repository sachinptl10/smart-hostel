const mongoose = require('mongoose');

const messExpenseSchema = new mongoose.Schema(
  {
    month: {
      type: String,
      required: [true, 'Month is required (e.g. November 2026)'],
      trim: true,
    },
    groceriesCost: {
      type: Number,
      default: 0,
    },
    vegetablesDairyCost: {
      type: Number,
      default: 0,
    },
    gasFuelCost: {
      type: Number,
      default: 0,
    },
    staffCost: {
      type: Number,
      default: 0,
    },
    totalCost: {
      type: Number,
      required: true,
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
    recordedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MessExpense', messExpenseSchema);
