const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper to generate JWT
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'super_secret_hostel_jwt_key_2026_secure',
    {
      expiresIn: process.env.JWT_EXPIRE || '30d',
    }
  );
};

/**
 * @desc    Register a new user (Student, Admin, or Maintenance Staff)
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'student',
      phone = '',
      rollNumber = '',
      roomNumber = '',
      hostelBlock = 'Block A',
      employeeId = '',
      specialization = '',
    } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required fields',
      });
    }

    // Role validation
    const validRoles = ['student', 'admin', 'maintenance'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role specified. Must be one of: ${validRoles.join(', ')}`,
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists',
      });
    }

    // Create user
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role,
      phone,
      rollNumber,
      roomNumber,
      hostelBlock,
      employeeId,
      specialization,
    });

    const token = generateToken(user._id, user.role);

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        rollNumber: user.rollNumber,
        roomNumber: user.roomNumber,
        hostelBlock: user.hostelBlock,
        employeeId: user.employeeId,
        specialization: user.specialization,
      },
    });
  } catch (error) {
    console.error('[AuthController.register] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration',
    });
  }
};

/**
 * @desc    Authenticate user & get token (Role-based login)
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    // Find user by email and explicitly select password field
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Verify password
    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Account is deactivated. Please contact hostel administration.',
      });
    }

    // If role was explicitly selected on login screen, verify role match
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `Account found, but role mismatch: You are registered as '${user.role}', not '${role}'.`,
      });
    }

    const token = generateToken(user._id, user.role);

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        rollNumber: user.rollNumber,
        roomNumber: user.roomNumber,
        hostelBlock: user.hostelBlock,
        employeeId: user.employeeId,
        specialization: user.specialization,
      },
    });
  } catch (error) {
    console.error('[AuthController.login] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during login',
    });
  }
};

/**
 * @desc    Get current logged in user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error('[AuthController.getMe] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error fetching user profile',
    });
  }
};

/**
 * @desc    Quick demo seed endpoint to create default accounts for Student, Admin, Maintenance
 * @route   POST /api/auth/seed
 * @access  Public (for initial setup/demo testing)
 */
const seedUsers = async (req, res) => {
  try {
    const defaultAccounts = [
      {
        name: 'Alex Johnson',
        email: 'student@hostel.com',
        password: 'password123',
        role: 'student',
        phone: '+91 9876543210',
        rollNumber: 'CS2026-042',
        roomNumber: '104-B',
        hostelBlock: 'Block A',
      },
      {
        name: 'Admin Warden',
        email: 'admin@hostel.com',
        password: 'password123',
        role: 'admin',
        phone: '+91 9876543211',
        employeeId: 'ADM-2026',
        hostelBlock: 'Admin Office',
      },
      {
        name: 'Robert Fixer',
        email: 'maintenance@hostel.com',
        password: 'password123',
        role: 'maintenance',
        phone: '+91 9876543212',
        employeeId: 'MAINT-007',
        specialization: 'Electrical & Plumbing',
        hostelBlock: 'Facility Workshop',
      },
    ];

    const results = [];
    for (const acc of defaultAccounts) {
      let existing = await User.findOne({ email: acc.email });
      if (!existing) {
        const created = await User.create(acc);
        results.push({ email: created.email, role: created.role, status: 'created' });
      } else {
        results.push({ email: existing.email, role: existing.role, status: 'already exists' });
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Demo seed executed successfully',
      accounts: results,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  register,
  login,
  getMe,
  seedUsers,
};
