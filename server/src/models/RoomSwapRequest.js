const mongoose = require('mongoose');

const roomSwapRequestSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    currentRoomNumber: {
      type: String,
      default: '',
      trim: true,
    },
    requestedRoom: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Room',
      default: null,
    },
    preferredRoomType: {
      type: String,
      enum: ['Single', 'Double', 'Triple', 'AC Double', 'Any'],
      default: 'Any',
    },
    reason: {
      type: String,
      required: [true, 'Reason for room change is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Pending', 'Approved', 'Rejected'],
      default: 'Pending',
    },
    adminRemarks: {
      type: String,
      default: '',
      trim: true,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('RoomSwapRequest', roomSwapRequestSchema);
