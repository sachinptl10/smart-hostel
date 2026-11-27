const Expense = require('../models/Expense');
const User = require('../models/User');

/**
 * @desc    Get expenses (Admin sees all, Student sees own) with category & status totals
 * @route   GET /api/expenses
 * @access  Private
 */
const getExpenses = async (req, res) => {
  try {
    const { status, month, search } = req.query;
    const filter = {};

    if (req.user.role === 'student') {
      filter.student = req.user._id;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (month && month !== 'All') {
      filter.month = { $regex: month.trim(), $options: 'i' };
    }

    let expenses = await Expense.find(filter)
      .populate('student', 'name email rollNumber roomNumber hostelBlock phone')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const q = search.trim().toLowerCase();
      expenses = expenses.filter(
        (exp) =>
          exp.month.toLowerCase().includes(q) ||
          exp.student?.name?.toLowerCase().includes(q) ||
          exp.student?.rollNumber?.toLowerCase().includes(q) ||
          exp.student?.roomNumber?.toLowerCase().includes(q)
      );
    }

    // Compute financial summary across the user's scope
    const scopeFilter =
      req.user.role === 'student' ? { student: req.user._id } : {};
    const allScoped = await Expense.find(scopeFilter);

    const summary = allScoped.reduce(
      (acc, e) => {
        acc.totalBilled += e.totalAmount || 0;
        acc.hostelFeeTotal += e.hostelFee || 0;
        acc.messChargeTotal += e.messCharge || 0;
        acc.electricityTotal += e.electricityBill || 0;
        acc.maintenanceTotal += e.maintenanceCharge || 0;

        if (e.status === 'Paid') {
          acc.totalCollected += e.totalAmount || 0;
        } else {
          acc.totalPending += e.totalAmount || 0;
        }
        return acc;
      },
      {
        totalBilled: 0,
        totalCollected: 0,
        totalPending: 0,
        hostelFeeTotal: 0,
        messChargeTotal: 0,
        electricityTotal: 0,
        maintenanceTotal: 0,
      }
    );

    return res.status(200).json({
      success: true,
      summary,
      expenses,
    });
  } catch (error) {
    console.error('[ExpenseController.getExpenses] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch expenses',
    });
  }
};

/**
 * @desc    Create a monthly expense bill for a student
 * @route   POST /api/expenses
 * @access  Private (Admin)
 */
const createExpense = async (req, res) => {
  try {
    const {
      studentId,
      month,
      hostelFee = 0,
      messCharge = 0,
      electricityBill = 0,
      maintenanceCharge = 0,
      status = 'Pending',
      dueDate,
      notes = '',
    } = req.body;

    if (!studentId || !month || !month.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Student and billing month are required',
      });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Valid student account not found',
      });
    }

    const hFee = Number(hostelFee) || 0;
    const mCharge = Number(messCharge) || 0;
    const eBill = Number(electricityBill) || 0;
    const maint = Number(maintenanceCharge) || 0;
    const totalAmount = hFee + mCharge + eBill + maint;

    const expense = await Expense.create({
      student: student._id,
      month: month.trim(),
      hostelFee: hFee,
      messCharge: mCharge,
      electricityBill: eBill,
      maintenanceCharge: maint,
      totalAmount,
      status,
      dueDate: dueDate
        ? new Date(dueDate)
        : new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
      paidAt: status === 'Paid' ? new Date() : null,
      notes: notes.trim(),
    });

    const populated = await Expense.findById(expense._id).populate(
      'student',
      'name email rollNumber roomNumber hostelBlock phone'
    );

    return res.status(201).json({
      success: true,
      message: `Expense bill created for ${student.name}`,
      expense: populated,
    });
  } catch (error) {
    console.error('[ExpenseController.createExpense] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create expense bill',
    });
  }
};

/**
 * @desc    Update expense payment status (Paid / Pending / Overdue)
 * @route   PUT /api/expenses/:id/status
 * @access  Private (Admin)
 */
const updateExpenseStatus = async (req, res) => {
  try {
    const { status, paymentMethod = '' } = req.body;
    const validStatuses = ['Paid', 'Pending', 'Overdue'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const expense = await Expense.findById(req.params.id);
    if (!expense) {
      return res.status(404).json({
        success: false,
        message: 'Expense record not found',
      });
    }

    expense.status = status;
    if (status === 'Paid') {
      expense.paidAt = new Date();
      expense.paymentMethod = paymentMethod.trim() || 'Online / UPI';
    } else {
      expense.paidAt = null;
      expense.paymentMethod = '';
    }

    await expense.save();

    const populated = await Expense.findById(expense._id).populate(
      'student',
      'name email rollNumber roomNumber hostelBlock phone'
    );

    return res.status(200).json({
      success: true,
      message: `Bill marked as ${status}`,
      expense: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update expense status',
    });
  }
};

/**
 * @desc    Seed sample expense bills for students
 * @route   POST /api/expenses/seed
 * @access  Private (Admin)
 */
const seedExpenses = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).limit(3);
    if (students.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No student accounts found to generate sample bills',
      });
    }

    for (const st of students) {
      const exists = await Expense.findOne({
        student: st._id,
        month: 'November 2026',
      });
      if (!exists) {
        await Expense.create({
          student: st._id,
          month: 'November 2026',
          hostelFee: 4500,
          messCharge: 3200,
          electricityBill: 480,
          maintenanceCharge: 200,
          totalAmount: 8380,
          status: 'Pending',
          dueDate: new Date('2026-11-30'),
          notes: 'Monthly hostel, mess, electricity & maintenance dues',
        });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Sample student expense bills seeded successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to seed expenses',
    });
  }
};

module.exports = {
  getExpenses,
  createExpense,
  updateExpenseStatus,
  seedExpenses,
};
