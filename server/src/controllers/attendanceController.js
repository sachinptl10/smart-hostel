const Attendance = require('../models/Attendance');
const LeaveRequest = require('../models/LeaveRequest');
const User = require('../models/User');

const formatLocalDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const getTodayDateStr = () => formatLocalDate(new Date());

/**
 * @desc    Get daily attendance, attendance history & leave requests (role-scoped)
 * @route   GET /api/attendance
 * @access  Private
 */
const getAttendanceOverview = async (req, res) => {
  try {
    const selectedDate = req.query.date || getTodayDateStr();

    if (req.user.role === 'student') {
      const history = await Attendance.find({ student: req.user._id }).sort({
        date: -1,
      });

      const todayRecord = history.find((h) => h.date === selectedDate) || null;

      const totalDays = history.length;
      const presentDays = history.filter(
        (h) => h.status === 'Present' || h.status === 'Late'
      ).length;
      const absentDays = history.filter((h) => h.status === 'Absent').length;
      const leaveDays = history.filter((h) => h.status === 'On Leave').length;
      const attendancePercentage =
        totalDays > 0 ? Math.round((presentDays / totalDays) * 100) : 100;

      const leaveRequests = await LeaveRequest.find({
        student: req.user._id,
      }).sort({ createdAt: -1 });

      return res.status(200).json({
        success: true,
        data: {
          selectedDate,
          todayRecord,
          dailyRoster: [],
          history,
          summary: {
            totalDays,
            presentDays,
            absentDays,
            leaveDays,
            attendancePercentage,
          },
          leaveRequests,
        },
      });
    }

    // Admin view: full student daily roster + history + all leave requests
    const students = await User.find({ role: 'student', isActive: true })
      .select('name rollNumber roomNumber hostelBlock phone')
      .sort({ roomNumber: 1, name: 1 });

    const todayRecords = await Attendance.find({ date: selectedDate });
    const recordMap = new Map(
      todayRecords.map((r) => [r.student.toString(), r])
    );

    const dailyRoster = students.map((st) => {
      const rec = recordMap.get(st._id.toString());
      return {
        student: st,
        status: rec ? rec.status : 'Unmarked',
        remarks: rec ? rec.remarks : '',
        date: selectedDate,
      };
    });

    const history = await Attendance.find()
      .populate('student', 'name rollNumber roomNumber')
      .sort({ date: -1, createdAt: -1 })
      .limit(50);

    const leaveRequests = await LeaveRequest.find()
      .populate('student', 'name rollNumber roomNumber phone')
      .sort({ createdAt: -1 });

    const presentCount = todayRecords.filter(
      (r) => r.status === 'Present' || r.status === 'Late'
    ).length;

    return res.status(200).json({
      success: true,
      data: {
        selectedDate,
        todayRecord: null,
        dailyRoster,
        history,
        summary: {
          totalStudents: students.length,
          markedToday: todayRecords.length,
          presentToday: presentCount,
          pendingLeaves: leaveRequests.filter((l) => l.status === 'Pending')
            .length,
        },
        leaveRequests,
      },
    });
  } catch (error) {
    console.error('[AttendanceController.getAttendanceOverview] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load attendance data',
    });
  }
};

/**
 * @desc    Mark or update daily attendance for a student
 * @route   POST /api/attendance/mark
 * @access  Private (Admin)
 */
const markAttendance = async (req, res) => {
  try {
    const { studentId, date, status, remarks = '' } = req.body;
    const validStatuses = ['Present', 'Absent', 'Late', 'On Leave'];

    if (!studentId || !status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Student ID and valid status (${validStatuses.join(', ')}) are required`,
      });
    }

    const targetDate = date || getTodayDateStr();

    const record = await Attendance.findOneAndUpdate(
      { student: studentId, date: targetDate },
      {
        student: studentId,
        date: targetDate,
        status,
        remarks: remarks.trim(),
        markedBy: req.user._id,
      },
      { new: true, upsert: true, runValidators: true }
    ).populate('student', 'name rollNumber roomNumber');

    return res.status(200).json({
      success: true,
      message: `Marked ${record.student?.name || 'student'} as ${status}`,
      record,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to mark attendance',
    });
  }
};

/**
 * @desc    Submit a leave / outpass request
 * @route   POST /api/attendance/leave
 * @access  Private (Student, Admin)
 */
const createLeaveRequest = async (req, res) => {
  try {
    const { fromDate, toDate, destination, reason } = req.body;

    if (!fromDate || !toDate || !destination || !reason) {
      return res.status(400).json({
        success: false,
        message: 'From date, to date, destination, and reason are required',
      });
    }

    const leave = await LeaveRequest.create({
      student: req.user._id,
      fromDate: new Date(fromDate),
      toDate: new Date(toDate),
      destination: destination.trim(),
      reason: reason.trim(),
      status: 'Pending',
    });

    const populated = await LeaveRequest.findById(leave._id).populate(
      'student',
      'name rollNumber roomNumber phone'
    );

    return res.status(201).json({
      success: true,
      message: 'Leave request submitted successfully',
      leave: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit leave request',
    });
  }
};

/**
 * @desc    Approve or Reject a leave request
 * @route   PUT /api/attendance/leave/:id
 * @access  Private (Admin)
 */
const updateLeaveStatus = async (req, res) => {
  try {
    const { status, adminRemarks = '' } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved or Rejected',
      });
    }

    const leave = await LeaveRequest.findById(req.params.id);
    if (!leave) {
      return res.status(404).json({
        success: false,
        message: 'Leave request not found',
      });
    }

    leave.status = status;
    leave.adminRemarks = adminRemarks.trim();
    leave.reviewedBy = req.user._id;
    await leave.save();

    // If approved, mark Attendance as 'On Leave' for each date in [fromDate, toDate]
    if (status === 'Approved') {
      const start = new Date(leave.fromDate);
      const end = new Date(leave.toDate);
      start.setHours(0, 0, 0, 0);
      end.setHours(0, 0, 0, 0);

      const cursor = new Date(start);
      let safety = 0;
      while (cursor <= end && safety < 60) {
        const dateStr = formatLocalDate(cursor);
        await Attendance.findOneAndUpdate(
          { student: leave.student, date: dateStr },
          {
            student: leave.student,
            date: dateStr,
            status: 'On Leave',
            remarks: `Approved Leave: ${leave.destination}`,
            markedBy: req.user._id,
          },
          { upsert: true, new: true, runValidators: true }
        );
        cursor.setDate(cursor.getDate() + 1);
        safety += 1;
      }
    }

    const populated = await LeaveRequest.findById(leave._id).populate(
      'student',
      'name rollNumber roomNumber phone'
    );

    return res.status(200).json({
      success: true,
      message: `Leave request ${status.toLowerCase()}`,
      leave: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update leave status',
    });
  }
};

/**
 * @desc    Seed sample attendance history and leave requests
 * @route   POST /api/attendance/seed
 * @access  Private
 */
const seedAttendanceData = async (req, res) => {
  try {
    const students = await User.find({ role: 'student' }).limit(3);
    if (students.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No student accounts found to seed attendance',
      });
    }

    const statuses = ['Present', 'Present', 'Present', 'Late', 'Absent'];
    for (const st of students) {
      for (let i = 1; i <= 5; i += 1) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];

        const existing = await Attendance.findOne({
          student: st._id,
          date: dateStr,
        });
        if (!existing) {
          await Attendance.create({
            student: st._id,
            date: dateStr,
            status: statuses[i - 1],
            remarks: statuses[i - 1] === 'Late' ? 'Returned at 10:15 PM' : '',
            markedBy: req.user._id,
          });
        }
      }
    }

    const leaveCount = await LeaveRequest.countDocuments();
    if (leaveCount === 0) {
      const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
      const twoDaysLater = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
      await LeaveRequest.create({
        student: students[0]._id,
        fromDate: tomorrow,
        toDate: twoDaysLater,
        destination: 'Home - Ahmedabad',
        reason: 'Family function over the weekend',
        status: 'Pending',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Sample attendance history and leave requests seeded',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to seed attendance data',
    });
  }
};

module.exports = {
  getAttendanceOverview,
  markAttendance,
  createLeaveRequest,
  updateLeaveStatus,
  seedAttendanceData,
};
