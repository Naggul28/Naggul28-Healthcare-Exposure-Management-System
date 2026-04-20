const express = require('express');
const router = express.Router();
const {
  createExposure,
  getExposures,
  getExposureById,
  updateExposure,
  deleteExposure,
  getDepartmentRecommendations,
  getMyExposures,
} = require('../controllers/exposureController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.route('/').get(protect, getExposures).post(protect, createExposure);
router.get('/my', protect, getMyExposures);
router.get('/recommendations/:department', protect, getDepartmentRecommendations);
router
  .route('/:id')
  .get(protect, getExposureById)
  .put(protect, updateExposure)
  .delete(protect, adminOnly, deleteExposure);

module.exports = router;
