const ExposureReport = require('../models/ExposureReport');
const { generateSafetyRecommendations } = require('../utils/riskAnalysis');
const { buildStatusFilter, normalizeReportPayload } = require('../utils/reportNormalization');

// @desc  Create exposure report
// @route POST /api/exposures
const createExposure = async (req, res, next) => {
  try {
    const report = await ExposureReport.create(normalizeReportPayload({
      ...req.body,
      reportedBy: req.user._id,
    }));

    await report.populate('reportedBy', 'name email role department');
    res.status(201).json(report);
  } catch (error) {
    next(error);
  }
};

// @desc  Get all exposures (admin sees all, users see own)
// @route GET /api/exposures
const getExposures = async (req, res, next) => {
  try {
    const { department, status, severity, exposureType, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (req.user.role !== 'admin') filter.reportedBy = req.user._id;
    if (department) filter.department = department;
    if (status) filter.status = buildStatusFilter(status);
    if (severity) filter.severity = severity;
    if (exposureType) filter.exposureType = exposureType;

    const total = await ExposureReport.countDocuments(filter);
    const reports = await ExposureReport.find(filter)
      .populate('reportedBy', 'name email role department')
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    res.json({
      reports,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    next(error);
  }
};

// @desc  Get single exposure report
// @route GET /api/exposures/:id
const getExposureById = async (req, res, next) => {
  try {
    const report = await ExposureReport.findById(req.params.id)
      .populate('reportedBy', 'name email role department')
      .populate('assignedTo', 'name email');

    if (!report) return res.status(404).json({ message: 'Report not found' });

    // Only admin or report owner can view
    if (req.user.role !== 'admin' && report.reportedBy._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(report);
  } catch (error) {
    next(error);
  }
};

// @desc  Update exposure report
// @route PUT /api/exposures/:id
const updateExposure = async (req, res, next) => {
  try {
    const report = await ExposureReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });

    const updates = normalizeReportPayload({ ...req.body });

    // Admin can update all fields; users can only update their own pending reports
    if (req.user.role !== 'admin') {
      if (report.reportedBy.toString() !== req.user._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
      if (report.status !== 'Pending') {
        return res.status(400).json({ message: 'Can only edit pending reports' });
      }
      // Users can't change status or riskLevel
      delete updates.status;
      delete updates.riskLevel;
      delete updates.adminNotes;
    }

    const updated = await ExposureReport.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('reportedBy', 'name email role department')
      .populate('assignedTo', 'name email');

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

// @desc  Delete exposure report (admin only)
// @route DELETE /api/exposures/:id
const deleteExposure = async (req, res, next) => {
  try {
    const report = await ExposureReport.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found' });
    await report.deleteOne();
    res.json({ message: 'Report deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc  Get safety recommendations for a department
// @route GET /api/exposures/recommendations/:department
const getDepartmentRecommendations = async (req, res, next) => {
  try {
    const { department } = req.params;
    const incidents = await ExposureReport.find({ department }).lean();
    const recommendations = generateSafetyRecommendations(incidents, department);
    res.json({ department, recommendations, totalIncidents: incidents.length });
  } catch (error) {
    next(error);
  }
};

// @desc  Get my exposure reports
// @route GET /api/exposures/my
const getMyExposures = async (req, res, next) => {
  try {
    const reports = await ExposureReport.find({ reportedBy: req.user._id })
      .sort({ createdAt: -1 })
      .populate('assignedTo', 'name email');
    res.json(reports);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createExposure,
  getExposures,
  getExposureById,
  updateExposure,
  deleteExposure,
  getDepartmentRecommendations,
  getMyExposures,
};
