const mongoose = require('mongoose');

const messFeedbackSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    mealType: {
      type: String,
      enum: ['Breakfast', 'Lunch', 'Snacks', 'Dinner', 'Overall'],
      default: 'Overall',
    },
    dishName: {
      type: String,
      default: '',
      trim: true,
    },
    menuDate: {
      type: String, // YYYY-MM-DD
      default: '',
      trim: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Feedback comment is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('MessFeedback', messFeedbackSchema);
