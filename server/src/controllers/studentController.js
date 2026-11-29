const User = require('../models/User');
const Room = require('../models/Room');
const Notice = require('../models/Notice');
const MessMenu = require('../models/MessMenu');
const Expense = require('../models/Expense');
const Complaint = require('../models/Complaint');

const DAYS_OF_WEEK = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * @desc    Get aggregated Student Dashboard data
 * @route   GET /api/student/dashboard
 * @access  Private (Student)
 */
const getStudentDashboard = async (req, res) => {
  try {
    const studentId = req.user._id;
    const profile = await User.findById(studentId).select('-password');

    // Find room by occupants or roomNumber
    let room = await Room.findOne({ occupants: studentId }).populate(
      'occupants',
      'name email phone rollNumber hostelBlock'
    );

    if (!room && profile.roomNumber) {
      room = await Room.findOne({ roomNumber: profile.roomNumber }).populate(
        'occupants',
        'name email phone rollNumber hostelBlock'
      );
    }

    let roommates = [];
    if (room && room.occupants) {
      roommates = room.occupants.filter(
        (occ) => occ._id.toString() !== studentId.toString()
      );
    }

    // Mess menu for today + full week
    const todayName = DAYS_OF_WEEK[new Date().getDay()];
    const weeklyMessMenu = await MessMenu.find();
    const todayMessMenu =
      weeklyMessMenu.find((m) => m.dayOfWeek === todayName) || null;

    // Hostel notices
    const notices = await Notice.find()
      .sort({ isPinned: -1, createdAt: -1 })
      .limit(10);

    // Monthly expenses
    const expenses = await Expense.find({ student: studentId }).sort({
      createdAt: -1,
    });

    // Complaint history
    const complaints = await Complaint.find({ student: studentId })
      .populate('assignedTo', 'name phone specialization')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        profile,
        room,
        roommates,
        todayMessMenu,
        weeklyMessMenu,
        notices,
        expenses,
        complaints,
      },
    });
  } catch (error) {
    console.error('[StudentController.getStudentDashboard] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to load student dashboard',
    });
  }
};

/**
 * @desc    Update student profile (phone / name)
 * @route   PUT /api/student/profile
 * @access  Private (Student)
 */
const updateStudentProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (name) user.name = name.trim();
    if (phone !== undefined) user.phone = phone.trim();

    await user.save();

    const updatedUser = await User.findById(user._id).select('-password');
    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update profile',
    });
  }
};

/**
 * @desc    Upload student profile photo
 * @route   POST /api/student/profile/photo
 * @access  Private (Student)
 */
const uploadStudentPhoto = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No photo file provided',
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const url = `/uploads/profiles/${req.file.filename}`;
    user.profilePhoto = url;
    await user.save();

    const updatedUser = await User.findById(user._id).select('-password');
    return res.status(200).json({
      success: true,
      message: 'Profile photo updated successfully',
      url,
      user: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to upload profile photo',
    });
  }
};

/**
 * @desc    Seed demo data for Student Dashboard (Room, Roommate, Mess, Notices, Expenses, Complaints)
 * @route   POST /api/student/seed-demo
 * @access  Private (Student)
 */
const seedStudentDemoData = async (req, res) => {
  try {
    const student = await User.findById(req.user._id);
    const roomNum = student.roomNumber || '104-B';
    const block = student.hostelBlock || 'Block A';

    // 1. Create a demo roommate if not existing
    let roommate = await User.findOne({ email: 'roommate@hostel.com' });
    if (!roommate) {
      roommate = await User.create({
        name: 'Rahul Sharma',
        email: 'roommate@hostel.com',
        password: 'password123',
        role: 'student',
        phone: '+91 9822011223',
        rollNumber: 'CS2026-043',
        roomNumber: roomNum,
        hostelBlock: block,
      });
    }

    // 2. Create or update Room
    let room = await Room.findOne({ roomNumber: roomNum });
    if (!room) {
      room = await Room.create({
        roomNumber: roomNum,
        hostelBlock: block,
        floor: 1,
        capacity: 2,
        roomType: 'AC Double',
        occupants: [student._id, roommate._id],
        status: 'Full',
      });
    } else {
      const occIds = room.occupants.map((id) => id.toString());
      if (!occIds.includes(student._id.toString())) room.occupants.push(student._id);
      if (!occIds.includes(roommate._id.toString())) room.occupants.push(roommate._id);
      room.status = room.occupants.length >= room.capacity ? 'Full' : 'Available';
      await room.save();
    }

    // 3. Seed Weekly Mess Menu if empty
    const menuCount = await MessMenu.countDocuments();
    if (menuCount === 0) {
      await MessMenu.insertMany([
        {
          dayOfWeek: 'Monday',
          breakfast: 'Aloo Paratha, Curd, Pickle, Tea/Coffee',
          lunch: 'Rajma Chawal, Mix Veg, Roti, Salad',
          snacks: 'Samosa & Masala Chai',
          dinner: 'Paneer Butter Masala, Jeera Rice, Tandoori Roti',
          specialNote: 'High protein Monday',
        },
        {
          dayOfWeek: 'Tuesday',
          breakfast: 'Idli Sambar, Coconut Chutney, Coffee',
          lunch: 'Dal Tadka, Bhindi Fry, Rice, Roti',
          snacks: 'Veg Sandwich & Lemon Tea',
          dinner: 'Chole Bhature, Green Chutney, Gulab Jamun',
        },
        {
          dayOfWeek: 'Wednesday',
          breakfast: 'Poha, Jalebi, Boiled Eggs / Sprouts, Tea',
          lunch: 'Kadhi Pakora, Aloo Jeera, Steamed Rice, Roti',
          snacks: 'Bread Pakora & Coffee',
          dinner: 'Egg Curry / Malai Kofta, Pulao, Roti',
        },
        {
          dayOfWeek: 'Thursday',
          breakfast: 'Masala Dosa, Sambar, Chutney, Tea/Coffee',
          lunch: 'Dal Makhani, Aloo Gobi, Rice, Roti',
          snacks: 'Bhel Puri & Cold Drink',
          dinner: 'Veg Biryani, Raita, Paneer Tikka',
          specialNote: 'Thursday Biryani Night',
        },
        {
          dayOfWeek: 'Friday',
          breakfast: 'Chole Kulche, Butter, Lassi / Tea',
          lunch: 'Moong Dal, Baingan Bharta, Rice, Roti',
          snacks: 'Aloo Tikki Chaat & Tea',
          dinner: 'Mix Veg Korma, Dal Fry, Jeera Rice, Roti',
        },
        {
          dayOfWeek: 'Saturday',
          breakfast: 'Pav Bhaji, Onion Salad, Coffee',
          lunch: 'Khichdi, Kadhi, Papad, Pickle',
          snacks: 'Pasta & Iced Tea',
          dinner: 'Shahi Paneer, Naan, Fried Rice, Ice Cream',
        },
        {
          dayOfWeek: 'Sunday',
          breakfast: 'Poori Bhaji, Halwa, Tea/Coffee',
          lunch: 'Special Thali (Paneer, Dal, Pulao, Sweet)',
          snacks: 'Veg Momos & Soup',
          dinner: 'Light Dal Khichdi, Roti, Custard',
          specialNote: 'Sunday Special Feast',
        },
      ]);
    }

    // 4. Seed Hostel Notices if empty
    const noticeCount = await Notice.countDocuments();
    if (noticeCount === 0) {
      await Notice.insertMany([
        {
          title: 'Monthly Hostel & Mess Fee Due Date',
          content: 'All students are requested to clear their November 2026 hostel and mess dues before the 30th of this month to avoid late charges.',
          category: 'Urgent',
          isPinned: true,
        },
        {
          title: 'Scheduled Water Tank Cleaning - Block A',
          content: 'Water supply in Block A will be temporarily suspended tomorrow between 10:00 AM and 12:30 PM for overhead tank sanitization.',
          category: 'Maintenance',
          isPinned: false,
        },
        {
          title: 'Winter Mess Menu Feedback Open',
          content: 'Students can submit suggestions for the upcoming December winter mess menu by Friday evening.',
          category: 'Mess',
          isPinned: false,
        },
      ]);
    }

    // 5. Seed Monthly Expenses for this student if empty
    const expCount = await Expense.countDocuments({ student: student._id });
    if (expCount === 0) {
      await Expense.insertMany([
        {
          student: student._id,
          month: 'November 2026',
          hostelFee: 4500,
          messCharge: 3200,
          electricityBill: 480,
          maintenanceCharge: 200,
          totalAmount: 8380,
          status: 'Pending',
          dueDate: new Date('2026-11-30'),
        },
        {
          student: student._id,
          month: 'October 2026',
          hostelFee: 4500,
          messCharge: 3100,
          electricityBill: 420,
          maintenanceCharge: 150,
          totalAmount: 8170,
          status: 'Paid',
          dueDate: new Date('2026-10-30'),
        },
      ]);
    }

    // 6. Seed Complaint History for this student if empty
    const compCount = await Complaint.countDocuments({ student: student._id });
    if (compCount === 0) {
      const maintStaff = await User.findOne({ role: 'maintenance' });
      await Complaint.insertMany([
        {
          student: student._id,
          roomNumber: roomNum,
          title: 'Ceiling Fan Making Loud Noise',
          description: 'The main ceiling fan near the study desk wobbles and makes a clicking noise at high speed.',
          category: 'Electrical',
          priority: 'High',
          status: maintStaff ? 'Assigned' : 'Pending',
          assignedTo: maintStaff ? maintStaff._id : null,
        },
        {
          student: student._id,
          roomNumber: roomNum,
          title: 'Bathroom Tap Leaking',
          description: 'Washbasin cold water tap drips continuously even when closed tightly.',
          category: 'Plumbing',
          priority: 'Medium',
          status: 'Resolved',
          assignedTo: maintStaff ? maintStaff._id : null,
          resolvedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
      ]);
    }

    return res.status(200).json({
      success: true,
      message: 'Student demo data seeded successfully',
    });
  } catch (error) {
    console.error('[StudentController.seedStudentDemoData] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to seed student demo data',
    });
  }
};

module.exports = {
  getStudentDashboard,
  updateStudentProfile,
  uploadStudentPhoto,
  seedStudentDemoData,
};
