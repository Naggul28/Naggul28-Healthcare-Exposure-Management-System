const express = require('express');
const router = express.Router();
const {
  getUsers,
  getUserById,
  updateUser,
  toggleUserStatus,
  deleteUser,
} = require('../controllers/userController');
const { protect, adminOnly, adminOrSelf } = require('../middleware/authMiddleware');

router.route('/').get(protect, adminOnly, getUsers);
router.route('/:id').get(protect, adminOrSelf, getUserById).put(protect, adminOrSelf, updateUser);
router.put('/:id/toggle-status', protect, adminOnly, toggleUserStatus);
router.delete('/:id', protect, adminOnly, deleteUser);

module.exports = router;
