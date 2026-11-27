const User = require('../models/User');
const Room = require('../models/Room');
const Complaint = require('../models/Complaint');
const Asset = require('../models/Asset');
const Expense = require('../models/Expense');
const MessExpense = require('../models/MessExpense');
const LeaveRequest = require('../models/LeaveRequest');
const Attendance = require('../models/Attendance');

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

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const parseMonthParam = (monthParam) => {
  const now = new Date();
  let year = now.getFullYear();
  let monthIndex = now.getMonth();

  if (typeof monthParam === 'string' && /^\d{4}-\d{2}$/.test(monthParam.trim())) {
    const [y, m] = monthParam.trim().split('-').map(Number);
    if (m >= 1 && m <= 12) {
      year = y;
      monthIndex = m - 1;
    }
  }

  const mm = String(monthIndex + 1).padStart(2, '0');
  const monthKey = `${year}-${mm}`;
  const monthLabel = `${MONTH_NAMES[monthIndex]} ${year}`;
  const startDate = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const endDate = new Date(year, monthIndex + 1, 0, 23, 59, 59, 999);

  return { monthKey, monthLabel, startDate, endDate };
};

const formatDateShort = (value) => {
  if (!value) return '-';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '-';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/**
 * @desc    Generate exportable monthly report data (JSON for client CSV export)
 * @route   GET /api/admin/reports?type=fees|mess|assets|attendance&month=YYYY-MM
 * @access  Private (Admin)
 */
const getMonthlyReport = async (req, res) => {
  try {
    const type = String(req.query.type || 'fees').toLowerCase();
    const { monthKey, monthLabel, startDate, endDate } = parseMonthParam(
      req.query.month
    );
    const monthRegex = new RegExp(`^${monthLabel}$`, 'i');

    if (type === 'fees') {
      const expenses = await Expense.find({
        $or: [
          { month: monthRegex },
          { createdAt: { $gte: startDate, $lte: endDate } },
        ],
      })
        .populate('student', 'name rollNumber roomNumber email')
        .sort({ createdAt: -1 });

      const columns = [
        'Student Name',
        'Roll Number',
        'Room',
        'Month',
        'Hostel Fee',
        'Mess Charge',
        'Electricity',
        'Maintenance',
        'Total Amount',
        'Status',
        'Paid Date',
        'Payment Method',
      ];

      let totalBilled = 0;
      let totalCollected = 0;
      let totalPending = 0;

      const rows = expenses.map((exp) => {
        const amt = exp.totalAmount || 0;
        totalBilled += amt;
        if (exp.status === 'Paid') {
          totalCollected += amt;
        } else {
          totalPending += amt;
        }
        return [
          exp.student?.name || 'Unknown Student',
          exp.student?.rollNumber || '-',
          exp.student?.roomNumber || '-',
          exp.month || monthLabel,
          exp.hostelFee || 0,
          exp.messCharge || 0,
          exp.electricityBill || 0,
          exp.maintenanceCharge || 0,
          amt,
          exp.status || 'Pending',
          formatDateShort(exp.paidAt),
          exp.paymentMethod || '-',
        ];
      });

      return res.status(200).json({
        success: true,
        data: {
          type: 'fees',
          title: 'Fee Collection Report',
          month: monthKey,
          monthLabel,
          columns,
          rows,
          summary: {
            recordCount: rows.length,
            primaryLabel: 'Total Billed',
            primaryValue: `₹${totalBilled.toLocaleString()}`,
            secondaryLabel: 'Collected / Pending',
            secondaryValue: `₹${totalCollected.toLocaleString()} / ₹${totalPending.toLocaleString()}`,
          },
        },
      });
    }

    if (type === 'mess') {
      const messExpenses = await MessExpense.find({
        $or: [
          { month: monthRegex },
          { createdAt: { $gte: startDate, $lte: endDate } },
        ],
      })
        .populate('recordedBy', 'name')
        .sort({ createdAt: -1 });

      const columns = [
        'Month',
        'Groceries',
        'Vegetables & Dairy',
        'Gas & Fuel',
        'Staff Cost',
        'Total Cost',
        'Notes',
        'Recorded By',
        'Recorded Date',
      ];

      let totalMessCost = 0;
      const rows = messExpenses.map((m) => {
        totalMessCost += m.totalCost || 0;
        return [
          m.month || monthLabel,
          m.groceriesCost || 0,
          m.vegetablesDairyCost || 0,
          m.gasFuelCost || 0,
          m.staffCost || 0,
          m.totalCost || 0,
          m.notes || '-',
          m.recordedBy?.name || 'Admin',
          formatDateShort(m.createdAt),
        ];
      });

      return res.status(200).json({
        success: true,
        data: {
          type: 'mess',
          title: 'Mess Expenses Report',
          month: monthKey,
          monthLabel,
          columns,
          rows,
          summary: {
            recordCount: rows.length,
            primaryLabel: 'Total Mess Cost',
            primaryValue: `₹${totalMessCost.toLocaleString()}`,
            secondaryLabel: 'Entries Logged',
            secondaryValue: `${rows.length} record${rows.length === 1 ? '' : 's'}`,
          },
        },
      });
    }

    if (type === 'assets') {
      const assets = await Asset.find({
        'replacementHistory.0': { $exists: true },
      }).select('assetId itemName category roomNumber replacementHistory');

      const columns = [
        'Asset ID',
        'Item Name',
        'Category',
        'Room',
        'Replacement Reason',
        'Replacement Cost',
        'Staff Responsible',
        'Old Condition',
        'New Asset ID',
        'Replacement Date',
      ];

      let totalCost = 0;
      const rows = [];

      assets.forEach((asset) => {
        (asset.replacementHistory || []).forEach((rep) => {
          const repDate = rep.replacementDate ? new Date(rep.replacementDate) : null;
          if (repDate && repDate >= startDate && repDate <= endDate) {
            totalCost += rep.replacementCost || 0;
            rows.push([
              asset.assetId,
              asset.itemName,
              asset.category,
              asset.roomNumber,
              rep.replacementReason || '-',
              rep.replacementCost || 0,
              rep.staffResponsible || '-',
              rep.oldAssetDetails?.condition || '-',
              rep.newAssetDetails?.assetId || '-',
              formatDateShort(rep.replacementDate),
            ]);
          }
        });
      });

      return res.status(200).json({
        success: true,
        data: {
          type: 'assets',
          title: 'Asset Replacement Report',
          month: monthKey,
          monthLabel,
          columns,
          rows,
          summary: {
            recordCount: rows.length,
            primaryLabel: 'Replacement Cost',
            primaryValue: `₹${totalCost.toLocaleString()}`,
            secondaryLabel: 'Assets Replaced',
            secondaryValue: `${rows.length} item${rows.length === 1 ? '' : 's'}`,
          },
        },
      });
    }

    if (type === 'attendance') {
      const records = await Attendance.find({
        date: { $regex: `^${monthKey}` },
      }).populate('student', 'name rollNumber roomNumber');

      const studentMap = new Map();
      records.forEach((rec) => {
        const sid = rec.student?._id?.toString() || 'unknown';
        if (!studentMap.has(sid)) {
          studentMap.set(sid, {
            name: rec.student?.name || 'Unknown Student',
            rollNumber: rec.student?.rollNumber || '-',
            roomNumber: rec.student?.roomNumber || '-',
            present: 0,
            absent: 0,
            late: 0,
            onLeave: 0,
          });
        }
        const entry = studentMap.get(sid);
        if (rec.status === 'Present') entry.present += 1;
        else if (rec.status === 'Absent') entry.absent += 1;
        else if (rec.status === 'Late') entry.late += 1;
        else if (rec.status === 'On Leave') entry.onLeave += 1;
      });

      const columns = [
        'Student Name',
        'Roll Number',
        'Room',
        'Month',
        'Present',
        'Absent',
        'Late',
        'On Leave',
        'Total Days',
        'Attendance %',
      ];

      let pctSum = 0;
      const rows = Array.from(studentMap.values()).map((s) => {
        const total = s.present + s.absent + s.late + s.onLeave;
        const pct = total > 0 ? Math.round(((s.present + s.late) / total) * 100) : 0;
        pctSum += pct;
        return [
          s.name,
          s.rollNumber,
          s.roomNumber,
          monthLabel,
          s.present,
          s.absent,
          s.late,
          s.onLeave,
          total,
          `${pct}%`,
        ];
      });

      const avgAttendance =
        rows.length > 0 ? Math.round(pctSum / rows.length) : 0;

      return res.status(200).json({
        success: true,
        data: {
          type: 'attendance',
          title: 'Attendance Summary Report',
          month: monthKey,
          monthLabel,
          columns,
          rows,
          summary: {
            recordCount: rows.length,
            primaryLabel: 'Avg Attendance',
            primaryValue: `${avgAttendance}%`,
            secondaryLabel: 'Students Tracked',
            secondaryValue: `${rows.length} student${rows.length === 1 ? '' : 's'}`,
          },
        },
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Invalid report type. Use fees, mess, assets, or attendance.',
    });
  } catch (error) {
    console.error('[AdminController.getMonthlyReport] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate monthly report',
    });
  }
};

module.exports = { getAdminDashboard, getMonthlyReport };
