const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    month: {
      type: String,
      required: true, // e.g. 'November 2026'
    },
    hostelFee: {
      type: Number,
      default: 0,
    },
    messCharge: {
      type: Number,
      default: 0,
    },
    electricityBill: {
      type: Number,
      default: 0,
    },
    maintenanceCharge: {
      type: Number,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['Paid', 'Pending', 'Overdue'],
      default: 'Pending',
    },
    dueDate: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Expense', expenseSchema);
