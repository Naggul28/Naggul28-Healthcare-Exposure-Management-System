const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getHeatmapData,
  getAllRecommendations,
} = require('../controllers/dashboardController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.get('/stats', protect, getDashboardStats);
router.get('/heatmap', protect, adminOnly, getHeatmapData);
router.get('/recommendations', protect, adminOnly, getAllRecommendations);

module.exports = router;
