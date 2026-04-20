const User = require('../models/User');

const normalizeOptionalString = (value) => {
  if (typeof value !== 'string') {
    return value;
  }

  const trimmed = value.trim();
  return trimmed || undefined;
};

// @desc  Get all users (admin only)
// @route GET /api/users
const getUsers = async (req, res, next) => {
  try {
    const { role, department, search, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    if (department) filter.department = department;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { employeeId: { $regex: search, $options: 'i' } },
      ];
    }

    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({ users, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @desc  Get user by ID
// @route GET /api/users/:id
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc  Update user profile
// @route PUT /api/users/:id
const updateUser = async (req, res, next) => {
  try {
    const { name, email, department, phone, employeeId } = req.body;

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const updateData = {};
    const unsetData = {};

    if (name !== undefined) updateData.name = typeof name === 'string' ? name.trim() : name;
    if (email !== undefined) updateData.email = typeof email === 'string' ? email.trim().toLowerCase() : email;
    if (department !== undefined) updateData.department = department;

    if (phone !== undefined) {
      const normalizedPhone = normalizeOptionalString(phone);
      if (normalizedPhone === undefined) unsetData.phone = 1;
      else updateData.phone = normalizedPhone;
    }

    if (employeeId !== undefined) {
      const normalizedEmployeeId = normalizeOptionalString(employeeId);
      if (normalizedEmployeeId === undefined) unsetData.employeeId = 1;
      else updateData.employeeId = normalizedEmployeeId;
    }

    if (req.user.role === 'admin') {
      if (req.body.role !== undefined) updateData.role = req.body.role;
      if (req.body.isActive !== undefined) updateData.isActive = req.body.isActive;
    }

    const updateOps = {};
    if (Object.keys(updateData).length > 0) updateOps.$set = updateData;
    if (Object.keys(unsetData).length > 0) updateOps.$unset = unsetData;

    const updated = await User.findByIdAndUpdate(req.params.id, updateOps, {
      new: true,
      runValidators: true,
      context: 'query',
    }).select('-password');

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc  Toggle user active status (admin only)
// @route PUT /api/users/:id/toggle-status
const toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });

    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`, user });
  } catch (error) {
    next(error);
  }
};

// @desc  Delete user (admin only)
// @route DELETE /api/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    if (user._id.toString() === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUsers, getUserById, updateUser, toggleUserStatus, deleteUser };
