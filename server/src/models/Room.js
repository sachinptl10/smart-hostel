const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, 'Room number is required'],
      unique: true,
      trim: true,
    },
    hostelBlock: {
      type: String,
      default: 'Block A',
      trim: true,
    },
    floor: {
      type: Number,
      default: 1,
    },
    capacity: {
      type: Number,
      required: [true, 'Room capacity is required'],
      min: 1,
      default: 2,
    },
    occupants: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    roomType: {
      type: String,
      enum: ['Single', 'Double', 'Triple', 'AC Double'],
      default: 'Double',
    },
    status: {
      type: String,
      enum: ['Available', 'Full', 'Maintenance'],
      default: 'Available',
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

roomSchema.virtual('occupiedCount').get(function () {
  return this.occupants ? this.occupants.length : 0;
});

module.exports = mongoose.model('Room', roomSchema);
