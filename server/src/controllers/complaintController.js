const Complaint = require('../models/Complaint');
const User = require('../models/User');

/**
 * @desc    Get complaints (scoped by user role)
 * @route   GET /api/complaints
 * @access  Private
 */
const getComplaints = async (req, res) => {
  try {
    const { status, category } = req.query;
    const filter = {};

    if (req.user.role === 'student') {
      filter.student = req.user._id;
    } else if (req.user.role === 'maintenance') {
      filter.assignedTo = req.user._id;
    }

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (category && category !== 'All') {
      filter.category = category;
    }

    const complaints = await Complaint.find(filter)
      .populate('student', 'name email rollNumber roomNumber phone')
      .populate('assignedTo', 'name email phone employeeId specialization')
      .sort({ createdAt: -1 });

    // Summary stats for the user's scope
    const scopeFilter = {};
    if (req.user.role === 'student') scopeFilter.student = req.user._id;
    if (req.user.role === 'maintenance') scopeFilter.assignedTo = req.user._id;

    const allScoped = await Complaint.find(scopeFilter);
    const summary = allScoped.reduce(
      (acc, c) => {
        acc.total += 1;
        if (c.status === 'Pending') acc.pending += 1;
        if (c.status === 'Assigned') acc.assigned += 1;
        if (c.status === 'In Progress') acc.inProgress += 1;
        if (c.status === 'Resolved') acc.resolved += 1;
        return acc;
      },
      { total: 0, pending: 0, assigned: 0, inProgress: 0, resolved: 0 }
    );

    return res.status(200).json({
      success: true,
      summary,
      complaints,
    });
  } catch (error) {
    console.error('[ComplaintController.getComplaints] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch complaints',
    });
  }
};

/**
 * @desc    Get all active maintenance staff for assignment
 * @route   GET /api/complaints/staff
 * @access  Private (Admin)
 */
const getMaintenanceStaff = async (req, res) => {
  try {
    const staff = await User.find({
      role: 'maintenance',
      isActive: true,
    })
      .select('name email phone employeeId specialization')
      .sort({ name: 1 });

    return res.status(200).json({
      success: true,
      staff,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch maintenance staff',
    });
  }
};

/**
 * @desc    Register a new complaint (with optional photos)
 * @route   POST /api/complaints
 * @access  Private (Student, Admin)
 */
const createComplaint = async (req, res) => {
  try {
    const {
      title,
      description,
      category = 'Other',
      priority = 'Medium',
      roomNumber,
      photos = [],
    } = req.body;

    if (!title || !description) {
      return res.status(400).json({
        success: false,
        message: 'Complaint title and description are required',
      });
    }

    const resolvedRoom = (roomNumber || req.user.roomNumber || '').trim();
    if (!resolvedRoom) {
      return res.status(400).json({
        success: false,
        message: 'Room number is required',
      });
    }

    const complaint = await Complaint.create({
      student: req.user._id,
      roomNumber: resolvedRoom,
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      photos: Array.isArray(photos) ? photos : [],
      status: 'Pending',
    });

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber roomNumber phone')
      .populate('assignedTo', 'name email phone employeeId specialization');

    return res.status(201).json({
      success: true,
      message: 'Complaint registered successfully',
      complaint: populated,
    });
  } catch (error) {
    console.error('[ComplaintController.createComplaint] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to register complaint',
    });
  }
};

/**
 * @desc    Assign maintenance staff to a complaint
 * @route   PUT /api/complaints/:id/assign
 * @access  Private (Admin)
 */
const assignMaintenanceStaff = async (req, res) => {
  try {
    const { staffId } = req.body;
    if (!staffId) {
      return res.status(400).json({
        success: false,
        message: 'Maintenance staff ID is required',
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    const staff = await User.findById(staffId);
    if (!staff || staff.role !== 'maintenance') {
      return res.status(404).json({
        success: false,
        message: 'Valid maintenance staff account not found',
      });
    }

    complaint.assignedTo = staff._id;
    if (complaint.status === 'Pending') {
      complaint.status = 'Assigned';
    }
    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber roomNumber phone')
      .populate('assignedTo', 'name email phone employeeId specialization');

    return res.status(200).json({
      success: true,
      message: `Complaint assigned to ${staff.name}`,
      complaint: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to assign maintenance staff',
    });
  }
};

/**
 * @desc    Update complaint status / resolve complaint
 * @route   PUT /api/complaints/:id/status
 * @access  Private (Admin, Maintenance)
 */
const updateComplaintStatus = async (req, res) => {
  try {
    const { status, resolutionNotes } = req.body;
    const validStatuses = ['Pending', 'Assigned', 'In Progress', 'Resolved'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${validStatuses.join(', ')}`,
      });
    }

    const complaint = await Complaint.findById(req.params.id);
    if (!complaint) {
      return res.status(404).json({
        success: false,
        message: 'Complaint not found',
      });
    }

    // Maintenance staff can only update complaints assigned to them
    if (
      req.user.role === 'maintenance' &&
      (!complaint.assignedTo ||
        complaint.assignedTo.toString() !== req.user._id.toString())
    ) {
      return res.status(403).json({
        success: false,
        message: 'You can only update complaints assigned to you',
      });
    }

    complaint.status = status;
    if (resolutionNotes !== undefined) {
      complaint.resolutionNotes = resolutionNotes.trim();
    }
    if (status === 'Resolved') {
      complaint.resolvedAt = new Date();
    } else {
      complaint.resolvedAt = null;
    }

    await complaint.save();

    const populated = await Complaint.findById(complaint._id)
      .populate('student', 'name email rollNumber roomNumber phone')
      .populate('assignedTo', 'name email phone employeeId specialization');

    return res.status(200).json({
      success: true,
      message: `Complaint marked as ${status}`,
      complaint: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update complaint status',
    });
  }
};

module.exports = {
  getComplaints,
  getMaintenanceStaff,
  createComplaint,
  assignMaintenanceStaff,
  updateComplaintStatus,
};
