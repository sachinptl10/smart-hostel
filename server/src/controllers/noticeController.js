const Notice = require('../models/Notice');

const getAudienceFilter = (role) => {
  if (role === 'student') return { $in: ['All', 'Students'] };
  if (role === 'maintenance') return { $in: ['All', 'Maintenance'] };
  return { $in: ['All', 'Students', 'Maintenance'] };
};

/**
 * @desc    Get all notices & unread notification count
 * @route   GET /api/notices
 * @access  Private
 */
const getNotices = async (req, res) => {
  try {
    const { category, search } = req.query;
    const filter = {
      targetAudience: getAudienceFilter(req.user.role),
    };

    if (category && category !== 'All') {
      filter.category = category;
    }
    if (search && search.trim()) {
      const regex = { $regex: search.trim(), $options: 'i' };
      filter.$or = [{ title: regex }, { content: regex }];
    }

    const notices = await Notice.find(filter)
      .populate('createdBy', 'name role')
      .sort({ isPinned: -1, createdAt: -1 });

    // Count unread notices for this user
    const allVisible = await Notice.find({
      targetAudience: getAudienceFilter(req.user.role),
    }).select('readBy');

    const userIdStr = req.user._id.toString();
    const unreadCount = allVisible.filter(
      (n) => !n.readBy.some((id) => id.toString() === userIdStr)
    ).length;

    return res.status(200).json({
      success: true,
      unreadCount,
      notices,
    });
  } catch (error) {
    console.error('[NoticeController.getNotices] Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch notices',
    });
  }
};

/**
 * @desc    Create a new notice
 * @route   POST /api/notices
 * @access  Private (Admin)
 */
const createNotice = async (req, res) => {
  try {
    const {
      title,
      content,
      category = 'General',
      isPinned = false,
      targetAudience = 'All',
    } = req.body;

    if (!title || !title.trim() || !content || !content.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Notice title and content are required',
      });
    }

    const notice = await Notice.create({
      title: title.trim(),
      content: content.trim(),
      category,
      isPinned: Boolean(isPinned),
      targetAudience,
      createdBy: req.user._id,
      readBy: [req.user._id],
    });

    const populated = await Notice.findById(notice._id).populate(
      'createdBy',
      'name role'
    );

    return res.status(201).json({
      success: true,
      message: 'Notice published successfully',
      notice: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to create notice',
    });
  }
};

/**
 * @desc    Update an existing notice
 * @route   PUT /api/notices/:id
 * @access  Private (Admin)
 */
const updateNotice = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    const { title, content, category, isPinned, targetAudience } = req.body;
    if (title !== undefined) notice.title = title.trim();
    if (content !== undefined) notice.content = content.trim();
    if (category) notice.category = category;
    if (isPinned !== undefined) notice.isPinned = Boolean(isPinned);
    if (targetAudience) notice.targetAudience = targetAudience;

    await notice.save();

    const populated = await Notice.findById(notice._id).populate(
      'createdBy',
      'name role'
    );

    return res.status(200).json({
      success: true,
      message: 'Notice updated successfully',
      notice: populated,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to update notice',
    });
  }
};

/**
 * @desc    Delete a notice
 * @route   DELETE /api/notices/:id
 * @access  Private (Admin)
 */
const deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) {
      return res.status(404).json({ success: false, message: 'Notice not found' });
    }

    return res.status(200).json({
      success: true,
      message: 'Notice deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to delete notice',
    });
  }
};

/**
 * @desc    Mark a single notice as read (notification acknowledged)
 * @route   PUT /api/notices/:id/read
 * @access  Private
 */
const markNoticeRead = async (req, res) => {
  try {
    await Notice.findByIdAndUpdate(req.params.id, {
      $addToSet: { readBy: req.user._id },
    });

    return res.status(200).json({
      success: true,
      message: 'Notification marked as read',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to mark notice read',
    });
  }
};

/**
 * @desc    Mark all visible notices as read
 * @route   PUT /api/notices/read-all
 * @access  Private
 */
const markAllNoticesRead = async (req, res) => {
  try {
    await Notice.updateMany(
      { targetAudience: getAudienceFilter(req.user.role) },
      { $addToSet: { readBy: req.user._id } }
    );

    return res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to mark all notices read',
    });
  }
};

module.exports = {
  getNotices,
  createNotice,
  updateNotice,
  deleteNotice,
  markNoticeRead,
  markAllNoticesRead,
};
