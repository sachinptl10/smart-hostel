const User = require('../models/User');
const Room = require('../models/Room');
const Complaint = require('../models/Complaint');
const Asset = require('../models/Asset');
const Expense = require('../models/Expense');
const MessExpense = require('../models/MessExpense');
const LeaveRequest = require('../models/LeaveRequest');

/**
 * @desc    Get aggregated Admin Dashboard KPIs & action items
 * @route   GET /api/admin/dashboard
 * @access  Private (Admin)
 */
const getAdminDashboard = async (req, res) => {
  try {
    const [
      totalStudents,
      rooms,
      pendingComplaints,
      assets,
      expenses,
      messExpenses,
      pendingLeaves,
      recentComplaints,
      damagedAssetsList,
    ] = await Promise.all([
      User.countDocuments({ role: 'student', isActive: true }),
      Room.find().select('status capacity occupants'),
      Complaint.countDocuments({ status: { $in: ['Pending', 'Assigned', 'In Progress'] } }),
      Asset.find().select('condition workingStatus assetId itemName roomNumber'),
      Expense.find().select('totalAmount status month'),
      MessExpense.find().select('totalCost month'),
      LeaveRequest.countDocuments({ status: 'Pending' }),
      Complaint.find({ status: { $ne: 'Resolved' } })
        .populate('student', 'name roomNumber')
        .sort({ createdAt: -1 })
        .limit(3),
      Asset.find({
        $or: [{ condition: 'Damaged' }, { workingStatus: 'Not Working' }],
      })
        .sort({ updatedAt: -1 })
        .limit(3),
    ]);

    const totalRooms = rooms.length;
    const availableRooms = rooms.filter(
      (r) =>
        r.status === 'Available' &&
        (r.occupants ? r.occupants.length : 0) < r.capacity
    ).length;

    const totalAssets = assets.length;
    const damagedAssets = assets.filter(
      (a) => a.condition === 'Damaged' || a.workingStatus === 'Not Working'
    ).length;
    const replacedAssets = assets.filter(
      (a) => a.condition === 'Replaced' || a.workingStatus === 'Retired'
    ).length;

    const studentExpensesTotal = expenses.reduce(
      (sum, e) => sum + (e.totalAmount || 0),
      0
    );
    const pendingDuesTotal = expenses
      .filter((e) => e.status !== 'Paid')
      .reduce((sum, e) => sum + (e.totalAmount || 0), 0);
    const messExpensesTotal = messExpenses.reduce(
      (sum, m) => sum + (m.totalCost || 0),
      0
    );
    const monthlyExpenses = studentExpensesTotal + messExpensesTotal;

    return res.status(200).json({
      success: true,
      data: {
        metrics: {
          totalStudents,
          totalRooms,
          availableRooms,
          pendingComplaints,
          totalAssets,
          damagedAssets,
          replacedAssets,
          monthlyExpenses,
          pendingDuesTotal,
          pendingLeaves,
        },
        recentComplaints,
        damagedAssetsList,
      },
    });
  } catch (error) {
    console.error('[AdminController.getAdminDashboard] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load admin dashboard',
    });
  }
};

module.exports = { getAdminDashboard };
