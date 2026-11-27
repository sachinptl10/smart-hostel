const Room = require('../models/Room');
const User = require('../models/User');
const RoomSwapRequest = require('../models/RoomSwapRequest');

/**
 * @desc    Get all rooms with occupancy stats & optional filters
 * @route   GET /api/rooms
 * @access  Private
 */
const getRooms = async (req, res) => {
  try {
    const { status, hostelBlock, search } = req.query;
    const filter = {};

    if (status && status !== 'All') {
      filter.status = status;
    }
    if (hostelBlock && hostelBlock !== 'All') {
      filter.hostelBlock = hostelBlock;
    }
    if (search) {
      filter.roomNumber = { $regex: search.trim(), $options: 'i' };
    }

    const rooms = await Room.find(filter)
      .populate('occupants', 'name email rollNumber phone hostelBlock')
      .sort({ hostelBlock: 1, roomNumber: 1 });

    // Compute overall summary across all rooms
    const allRooms = await Room.find();
    const summary = allRooms.reduce(
      (acc, r) => {
        const occCount = r.occupants ? r.occupants.length : 0;
        acc.totalRooms += 1;
        acc.totalCapacity += r.capacity;
        acc.totalOccupied += occCount;
        if (r.status === 'Available' && occCount < r.capacity) {
          acc.availableRooms += 1;
        } else if (r.status === 'Full' || occCount >= r.capacity) {
          acc.fullRooms += 1;
        }
        return acc;
      },
      {
        totalRooms: 0,
        availableRooms: 0,
        fullRooms: 0,
        totalCapacity: 0,
        totalOccupied: 0,
      }
    );

    return res.status(200).json({
      success: true,
      summary,
      rooms,
    });
  } catch (error) {
    console.error('[RoomController.getRooms] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch rooms',
    });
  }
};

/**
 * @desc    Get students list (highlighting unallocated students) for room allocation
 * @route   GET /api/rooms/students
 * @access  Private (Admin)
 */
const getStudentsForAllocation = async (req, res) => {
  try {
    const students = await User.find({ role: 'student', isActive: true })
      .select('name email rollNumber phone roomNumber hostelBlock')
      .sort({ roomNumber: 1, name: 1 });

    return res.status(200).json({
      success: true,
      students,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch students',
    });
  }
};

/**
 * @desc    Add a new hostel room
 * @route   POST /api/rooms
 * @access  Private (Admin)
 */
const createRoom = async (req, res) => {
  try {
    const {
      roomNumber,
      hostelBlock = 'Block A',
      floor = 1,
      capacity = 2,
      roomType = 'Double',
      status = 'Available',
    } = req.body;

    if (!roomNumber || !roomNumber.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Room number is required',
      });
    }

    const existing = await Room.findOne({ roomNumber: roomNumber.trim() });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Room ${roomNumber.trim()} already exists`,
      });
    }

    const parsedCapacity = Number(capacity);
    if (Number.isNaN(parsedCapacity) || parsedCapacity < 1) {
      return res.status(400).json({
        success: false,
        message: 'Room capacity must be at least 1',
      });
    }

    const room = await Room.create({
      roomNumber: roomNumber.trim(),
      hostelBlock: hostelBlock.trim(),
      floor: Number(floor) || 1,
      capacity: parsedCapacity,
      roomType,
      status,
      occupants: [],
    });

    return res.status(201).json({
      success: true,
      message: `Room ${room.roomNumber} created successfully`,
      room,
    });
  } catch (error) {
    console.error('[RoomController.createRoom] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create room',
    });
  }
};

/**
 * @desc    Update room details (capacity, type, status, block, floor)
 * @route   PUT /api/rooms/:id
 * @access  Private (Admin)
 */
const updateRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    const { hostelBlock, floor, capacity, roomType, status } = req.body;

    if (capacity !== undefined) {
      const parsedCap = Number(capacity);
      if (Number.isNaN(parsedCap) || parsedCap < room.occupants.length) {
        return res.status(400).json({
          success: false,
          message: `Capacity cannot be less than current occupancy (${room.occupants.length})`,
        });
      }
      room.capacity = parsedCap;
    }

    if (hostelBlock) room.hostelBlock = hostelBlock.trim();
    if (floor !== undefined) room.floor = Number(floor) || 1;
    if (roomType) room.roomType = roomType;
    if (status) {
      room.status = status;
    } else {
      room.status = room.occupants.length >= room.capacity ? 'Full' : 'Available';
    }

    await room.save();
    const populated = await Room.findById(room._id).populate(
      'occupants',
      'name email rollNumber phone hostelBlock'
    );

    return res.status(200).json({
      success: true,
      message: 'Room updated successfully',
      room: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update room',
    });
  }
};

/**
 * @desc    Allocate a student to a room
 * @route   POST /api/rooms/:id/allocate
 * @access  Private (Admin)
 */
const allocateRoom = async (req, res) => {
  try {
    const { studentId } = req.body;
    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Student ID is required for allocation',
      });
    }

    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    if (room.status === 'Maintenance') {
      return res.status(400).json({
        success: false,
        message: 'Cannot allocate a room currently under Maintenance',
      });
    }

    const alreadyInRoom = room.occupants.some(
      (id) => id.toString() === studentId.toString()
    );
    if (alreadyInRoom) {
      return res.status(400).json({
        success: false,
        message: 'Student is already allocated to this room',
      });
    }

    if (room.occupants.length >= room.capacity) {
      return res.status(400).json({
        success: false,
        message: `Room ${room.roomNumber} is already at full capacity (${room.capacity}/${room.capacity})`,
      });
    }

    const student = await User.findById(studentId);
    if (!student || student.role !== 'student') {
      return res.status(404).json({
        success: false,
        message: 'Valid student account not found',
      });
    }

    // Remove student from any previous room
    const previousRooms = await Room.find({ occupants: student._id });
    for (const prevRoom of previousRooms) {
      prevRoom.occupants = prevRoom.occupants.filter(
        (id) => id.toString() !== student._id.toString()
      );
      if (prevRoom.status !== 'Maintenance') {
        prevRoom.status =
          prevRoom.occupants.length >= prevRoom.capacity ? 'Full' : 'Available';
      }
      await prevRoom.save();
    }

    // Add student to target room
    room.occupants.push(student._id);
    room.status =
      room.occupants.length >= room.capacity ? 'Full' : 'Available';
    await room.save();

    // Update student profile
    student.roomNumber = room.roomNumber;
    student.hostelBlock = room.hostelBlock;
    await student.save();

    const populated = await Room.findById(room._id).populate(
      'occupants',
      'name email rollNumber phone hostelBlock'
    );

    return res.status(200).json({
      success: true,
      message: `${student.name} allocated to Room ${room.roomNumber}`,
      room: populated,
    });
  } catch (error) {
    console.error('[RoomController.allocateRoom] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to allocate room',
    });
  }
};

/**
 * @desc    Deallocate (remove) a student from a room
 * @route   POST /api/rooms/:id/deallocate
 * @access  Private (Admin)
 */
const deallocateRoom = async (req, res) => {
  try {
    const { studentId } = req.body;
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ success: false, message: 'Room not found' });
    }

    room.occupants = room.occupants.filter(
      (id) => id.toString() !== studentId.toString()
    );
    if (room.status !== 'Maintenance') {
      room.status =
        room.occupants.length >= room.capacity ? 'Full' : 'Available';
    }
    await room.save();

    const student = await User.findById(studentId);
    if (student && student.roomNumber === room.roomNumber) {
      student.roomNumber = '';
      await student.save();
    }

    const populated = await Room.findById(room._id).populate(
      'occupants',
      'name email rollNumber phone hostelBlock'
    );

    return res.status(200).json({
      success: true,
      message: 'Student removed from room',
      room: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to deallocate student',
    });
  }
};

/**
 * @desc    Seed sample rooms and unallocated students for testing
 * @route   POST /api/rooms/seed
 * @access  Private (Admin)
 */
const seedRoomsData = async (req, res) => {
  try {
    const sampleRooms = [
      { roomNumber: '101-A', hostelBlock: 'Block A', floor: 1, capacity: 2, roomType: 'Double', status: 'Available' },
      { roomNumber: '102-A', hostelBlock: 'Block A', floor: 1, capacity: 3, roomType: 'Triple', status: 'Available' },
      { roomNumber: '201-A', hostelBlock: 'Block A', floor: 2, capacity: 1, roomType: 'Single', status: 'Available' },
      { roomNumber: '202-B', hostelBlock: 'Block B', floor: 2, capacity: 2, roomType: 'AC Double', status: 'Available' },
      { roomNumber: '203-B', hostelBlock: 'Block B', floor: 2, capacity: 2, roomType: 'Double', status: 'Maintenance' },
    ];

    for (const r of sampleRooms) {
      const exists = await Room.findOne({ roomNumber: r.roomNumber });
      if (!exists) {
        await Room.create(r);
      }
    }

    const sampleStudents = [
      {
        name: 'Priya Verma',
        email: 'priya@hostel.com',
        password: 'password123',
        role: 'student',
        phone: '+91 9811223344',
        rollNumber: 'CS2026-051',
        roomNumber: '',
        hostelBlock: 'Block A',
      },
      {
        name: 'Karan Mehta',
        email: 'karan@hostel.com',
        password: 'password123',
        role: 'student',
        phone: '+91 9811223355',
        rollNumber: 'EC2026-019',
        roomNumber: '',
        hostelBlock: 'Block B',
      },
    ];

    for (const st of sampleStudents) {
      const exists = await User.findOne({ email: st.email });
      if (!exists) {
        await User.create(st);
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Sample rooms and students seeded successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to seed rooms',
    });
  }
};

/**
 * @desc    Get room swap/change requests (Student sees own, Admin sees all)
 * @route   GET /api/rooms/swap-requests
 * @access  Private
 */
const getSwapRequests = async (req, res) => {
  try {
    const filter =
      req.user.role === 'student' ? { student: req.user._id } : {};

    const requests = await RoomSwapRequest.find(filter)
      .populate('student', 'name email rollNumber roomNumber phone')
      .populate('requestedRoom', 'roomNumber hostelBlock roomType capacity occupants')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      requests,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch room swap requests',
    });
  }
};

/**
 * @desc    Submit a room swap/change request
 * @route   POST /api/rooms/swap-requests
 * @access  Private (Student, Admin)
 */
const createSwapRequest = async (req, res) => {
  try {
    const {
      requestedRoomId = null,
      preferredRoomType = 'Any',
      reason,
    } = req.body;

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Reason for room change is required',
      });
    }

    const request = await RoomSwapRequest.create({
      student: req.user._id,
      currentRoomNumber: req.user.roomNumber || 'Unassigned',
      requestedRoom: requestedRoomId || null,
      preferredRoomType,
      reason: reason.trim(),
      status: 'Pending',
    });

    const populated = await RoomSwapRequest.findById(request._id)
      .populate('student', 'name email rollNumber roomNumber phone')
      .populate('requestedRoom', 'roomNumber hostelBlock roomType capacity occupants');

    return res.status(201).json({
      success: true,
      message: 'Room change request submitted successfully',
      request: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit room change request',
    });
  }
};

/**
 * @desc    Approve or Reject a room swap request (auto-moves student if Approved)
 * @route   PUT /api/rooms/swap-requests/:id
 * @access  Private (Admin)
 */
const reviewSwapRequest = async (req, res) => {
  try {
    const { status, targetRoomId, adminRemarks = '' } = req.body;
    if (!['Approved', 'Rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be Approved or Rejected',
      });
    }

    const swap = await RoomSwapRequest.findById(req.params.id);
    if (!swap) {
      return res.status(404).json({
        success: false,
        message: 'Room swap request not found',
      });
    }

    if (status === 'Approved') {
      const destRoomId = targetRoomId || swap.requestedRoom;
      if (!destRoomId) {
        return res.status(400).json({
          success: false,
          message: 'Please select an available target room to approve swap',
        });
      }

      const targetRoom = await Room.findById(destRoomId);
      if (!targetRoom) {
        return res.status(404).json({
          success: false,
          message: 'Target room not found',
        });
      }
      if (targetRoom.status === 'Maintenance') {
        return res.status(400).json({
          success: false,
          message: 'Target room is under Maintenance',
        });
      }
      if (targetRoom.occupants.length >= targetRoom.capacity) {
        return res.status(400).json({
          success: false,
          message: `Room ${targetRoom.roomNumber} is already full`,
        });
      }

      const student = await User.findById(swap.student);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: 'Student not found',
        });
      }

      // Remove student from any previous room
      const previousRooms = await Room.find({ occupants: student._id });
      for (const prevRoom of previousRooms) {
        prevRoom.occupants = prevRoom.occupants.filter(
          (id) => id.toString() !== student._id.toString()
        );
        if (prevRoom.status !== 'Maintenance') {
          prevRoom.status =
            prevRoom.occupants.length >= prevRoom.capacity ? 'Full' : 'Available';
        }
        await prevRoom.save();
      }

      // Add student to target room
      if (!targetRoom.occupants.some((id) => id.toString() === student._id.toString())) {
        targetRoom.occupants.push(student._id);
      }
      targetRoom.status =
        targetRoom.occupants.length >= targetRoom.capacity ? 'Full' : 'Available';
      await targetRoom.save();

      student.roomNumber = targetRoom.roomNumber;
      student.hostelBlock = targetRoom.hostelBlock;
      await student.save();

      swap.requestedRoom = targetRoom._id;
    }

    swap.status = status;
    swap.adminRemarks = adminRemarks.trim();
    swap.reviewedBy = req.user._id;
    await swap.save();

    const populated = await RoomSwapRequest.findById(swap._id)
      .populate('student', 'name email rollNumber roomNumber phone')
      .populate('requestedRoom', 'roomNumber hostelBlock roomType capacity occupants');

    return res.status(200).json({
      success: true,
      message: `Room change request ${status.toLowerCase()}`,
      request: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to review room swap request',
    });
  }
};

module.exports = {
  getRooms,
  getStudentsForAllocation,
  createRoom,
  updateRoom,
  allocateRoom,
  deallocateRoom,
  seedRoomsData,
  getSwapRequests,
  createSwapRequest,
  reviewSwapRequest,
};
