const ExposureReport = require('../models/ExposureReport');
const User = require('../models/User');
const { generateHeatmapData, generateSafetyRecommendations } = require('../utils/riskAnalysis');
const { buildStatusFilter, mergeStatusBuckets } = require('../utils/reportNormalization');

// @desc  Get dashboard statistics
// @route GET /api/dashboard/stats
const getDashboardStats = async (req, res, next) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userFilter = isAdmin ? {} : { reportedBy: req.user._id };

    // Basic counts
    const totalIncidents = await ExposureReport.countDocuments(userFilter);
    const pendingCount = await ExposureReport.countDocuments({ ...userFilter, status: 'Pending' });
    const resolvedCount = await ExposureReport.countDocuments({
      ...userFilter,
      status: buildStatusFilter('Resolved'),
    });
    const criticalCount = await ExposureReport.countDocuments({
      ...userFilter,
      severity: 'Critical',
    });

    // By exposure type
    const byType = await ExposureReport.aggregate([
      { $match: isAdmin ? {} : { reportedBy: req.user._id } },
      { $group: { _id: '$exposureType', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // By department (admin only)
    const byDepartment = isAdmin
      ? await ExposureReport.aggregate([
          { $group: { _id: '$department', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ])
      : [];

    // By severity
    const bySeverity = await ExposureReport.aggregate([
      { $match: isAdmin ? {} : { reportedBy: req.user._id } },
      { $group: { _id: '$severity', count: { $sum: 1 } } },
    ]);

    // By status
    const byStatusRaw = await ExposureReport.aggregate([
      { $match: isAdmin ? {} : { reportedBy: req.user._id } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byStatus = mergeStatusBuckets(byStatusRaw);

    // Monthly trend (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyTrend = await ExposureReport.aggregate([
      {
        $match: {
          ...(isAdmin ? {} : { reportedBy: req.user._id }),
          dateOfExposure: { $gte: sixMonthsAgo },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: '$dateOfExposure' },
            month: { $month: '$dateOfExposure' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    // Total users (admin only)
    const totalUsers = isAdmin ? await User.countDocuments() : null;

    // Recent reports
    const recentReports = await ExposureReport.find(userFilter)
      .populate('reportedBy', 'name role department')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      totalIncidents,
      pendingCount,
      resolvedCount,
      criticalCount,
      totalUsers,
      byType,
      byDepartment,
      bySeverity,
      byStatus,
      monthlyTrend,
      recentReports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc  Get heatmap data
// @route GET /api/dashboard/heatmap
const getHeatmapData = async (req, res, next) => {
  try {
    const heatmapData = await generateHeatmapData(ExposureReport);
    res.json(heatmapData);
  } catch (error) {
    next(error);
  }
};

// @desc  Get all recommendations
// @route GET /api/dashboard/recommendations
const getAllRecommendations = async (req, res, next) => {
  try {
    const departments = [
      'Emergency', 'ICU', 'Surgery', 'Pediatrics', 'Oncology',
      'Radiology', 'Laboratory', 'Pharmacy', 'General Ward', 'Outpatient', 'Administration',
    ];

    const allRecs = [];
    for (const dept of departments) {
      const incidents = await ExposureReport.find({ department: dept }).lean();
      if (incidents.length > 0) {
        const recs = generateSafetyRecommendations(incidents, dept);
        allRecs.push({ department: dept, recommendations: recs, totalIncidents: incidents.length });
      }
    }

    res.json(allRecs);
  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats, getHeatmapData, getAllRecommendations };
