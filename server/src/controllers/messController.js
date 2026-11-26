const MessMenu = require('../models/MessMenu');
const MessExpense = require('../models/MessExpense');
const MessFeedback = require('../models/MessFeedback');

const ORDERED_DAYS = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

const JS_DAY_MAP = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * @desc    Get daily menu, weekly menu, monthly mess expenses & feedback
 * @route   GET /api/mess
 * @access  Private
 */
const getMessOverview = async (req, res) => {
  try {
    const rawMenu = await MessMenu.find();
    const weeklyMenu = ORDERED_DAYS.map((day) =>
      rawMenu.find((item) => item.dayOfWeek === day)
    ).filter(Boolean);

    const todayName = JS_DAY_MAP[new Date().getDay()];
    const todayMenu =
      weeklyMenu.find((m) => m.dayOfWeek === todayName) || null;

    const messExpenses = await MessExpense.find().sort({ createdAt: -1 });
    const feedbacks = await MessFeedback.find()
      .populate('student', 'name rollNumber roomNumber')
      .sort({ createdAt: -1 });

    const averageRating =
      feedbacks.length > 0
        ? Number(
            (
              feedbacks.reduce((sum, f) => sum + f.rating, 0) /
              feedbacks.length
            ).toFixed(1)
          )
        : 0;

    return res.status(200).json({
      success: true,
      data: {
        todayMenu,
        weeklyMenu,
        messExpenses,
        feedbacks,
        averageRating,
      },
    });
  } catch (error) {
    console.error('[MessController.getMessOverview] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load mess management data',
    });
  }
};

/**
 * @desc    Create or update menu for a specific day of the week
 * @route   PUT /api/mess/menu/:dayOfWeek
 * @access  Private (Admin)
 */
const upsertDayMenu = async (req, res) => {
  try {
    const { dayOfWeek } = req.params;
    if (!ORDERED_DAYS.includes(dayOfWeek)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid day of week',
      });
    }

    const { breakfast, lunch, snacks, dinner, specialNote = '' } = req.body;
    if (!breakfast || !lunch || !snacks || !dinner) {
      return res.status(400).json({
        success: false,
        message: 'Breakfast, lunch, snacks, and dinner items are required',
      });
    }

    const menu = await MessMenu.findOneAndUpdate(
      { dayOfWeek },
      {
        dayOfWeek,
        breakfast: breakfast.trim(),
        lunch: lunch.trim(),
        snacks: snacks.trim(),
        dinner: dinner.trim(),
        specialNote: specialNote.trim(),
      },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: `${dayOfWeek} menu updated successfully`,
      menu,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update mess menu',
    });
  }
};

/**
 * @desc    Add a monthly mess expense record
 * @route   POST /api/mess/expenses
 * @access  Private (Admin)
 */
const addMessExpense = async (req, res) => {
  try {
    const {
      month,
      groceriesCost = 0,
      vegetablesDairyCost = 0,
      gasFuelCost = 0,
      staffCost = 0,
      notes = '',
    } = req.body;

    if (!month || !month.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Month is required (e.g. November 2026)',
      });
    }

    const g = Number(groceriesCost) || 0;
    const v = Number(vegetablesDairyCost) || 0;
    const f = Number(gasFuelCost) || 0;
    const s = Number(staffCost) || 0;
    const totalCost = g + v + f + s;

    const expense = await MessExpense.create({
      month: month.trim(),
      groceriesCost: g,
      vegetablesDairyCost: v,
      gasFuelCost: f,
      staffCost: s,
      totalCost,
      notes: notes.trim(),
      recordedBy: req.user._id,
    });

    return res.status(201).json({
      success: true,
      message: `Mess expense for ${expense.month} recorded`,
      expense,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to record mess expense',
    });
  }
};

/**
 * @desc    Submit mess food feedback
 * @route   POST /api/mess/feedback
 * @access  Private (Student, Admin)
 */
const submitFeedback = async (req, res) => {
  try {
    const { mealType = 'Overall', rating, comment } = req.body;
    const parsedRating = Number(rating);

    if (!parsedRating || parsedRating < 1 || parsedRating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5',
      });
    }
    if (!comment || !comment.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Feedback comment is required',
      });
    }

    const feedback = await MessFeedback.create({
      student: req.user._id,
      mealType,
      rating: parsedRating,
      comment: comment.trim(),
    });

    const populated = await MessFeedback.findById(feedback._id).populate(
      'student',
      'name rollNumber roomNumber'
    );

    return res.status(201).json({
      success: true,
      message: 'Thank you for your mess feedback!',
      feedback: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit feedback',
    });
  }
};

/**
 * @desc    Seed sample mess menus, expenses & feedback
 * @route   POST /api/mess/seed
 * @access  Private
 */
const seedMessData = async (req, res) => {
  try {
    const expCount = await MessExpense.countDocuments();
    if (expCount === 0) {
      await MessExpense.insertMany([
        {
          month: 'November 2026',
          groceriesCost: 42000,
          vegetablesDairyCost: 28500,
          gasFuelCost: 11200,
          staffCost: 35000,
          totalCost: 116700,
          notes: 'Includes winter feast special groceries',
          recordedBy: req.user._id,
        },
        {
          month: 'October 2026',
          groceriesCost: 39500,
          vegetablesDairyCost: 26800,
          gasFuelCost: 10800,
          staffCost: 35000,
          totalCost: 112100,
          notes: 'Regular monthly mess operations',
          recordedBy: req.user._id,
        },
      ]);
    }

    const fbCount = await MessFeedback.countDocuments();
    if (fbCount === 0) {
      await MessFeedback.create({
        student: req.user._id,
        mealType: 'Dinner',
        rating: 5,
        comment: 'Thursday Biryani Night was delicious and well-cooked!',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Sample mess expenses and feedback seeded successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to seed mess data',
    });
  }
};

module.exports = {
  getMessOverview,
  upsertDayMenu,
  addMessExpense,
  submitFeedback,
  seedMessData,
};
