const mongoose = require('mongoose');
const {
  REPORT_RISK_LEVELS,
  REPORT_STATUSES,
  normalizeReportForResponse,
  normalizeRiskLevel,
  normalizeStatus,
} = require('../utils/reportNormalization');

const transformReport = (doc, ret) => normalizeReportForResponse(ret);

const exposureReportSchema = new mongoose.Schema(
  {
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    exposureType: {
      type: String,
      enum: [
        'Needlestick Injury',
        'Blood/Body Fluid Contact',
        'Infectious Disease',
        'Chemical Exposure',
        'Radiation Exposure',
        'Splash/Splatter',
        'Other',
      ],
      required: true,
    },

    department: {
      type: String,
      enum: [
        'Emergency',
        'ICU',
        'Surgery',
        'Pediatrics',
        'Oncology',
        'Radiology',
        'Laboratory',
        'Pharmacy',
        'General Ward',
        'Outpatient',
        'Administration',
      ],
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    dateOfExposure: {
      type: Date,
      required: true,
    },

    description: {
      type: String,
      required: true,
      minlength: 10,
    },

    severity: {
      type: String,
      enum: ['Low', 'Moderate', 'High', 'Critical'],
      required: true,
    },

    riskLevel: {
      type: String,
      enum: REPORT_RISK_LEVELS,
      default: 'Moderate',
      set: normalizeRiskLevel,
    },

    // ✅ STATUS FLOW
    status: {
      type: String,
      enum: REPORT_STATUSES,
      default: 'Pending',
      set: normalizeStatus,
    },

    // ✅ ADMIN ACTION FIELDS
    actionTaken: {
      type: String,
      default: '',
    },

    reviewedBy: {
      type: String,
      default: '',
    },

    bodyPartAffected:{
      type: String,
      default: '',
    },

    protectiveEquipmentUsed: {
      type: Boolean,
      default: false,
    },

    immediateActionTaken: {
      type: String,
      default: '',
    },

    adminNotes: {
      type: String,
      default: '',
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },

    followUpDate: {
      type: Date,
    },

    patientInvolved: {
      type: Boolean,
      default: false,
    },

    witnessPresent: {
      type: Boolean,
      default: false,
    },

    witnessName: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
    toJSON: { transform: transformReport },
    toObject: { transform: transformReport },
  }
);

// ✅ INDEXES
exposureReportSchema.index({ department: 1, status: 1 });
exposureReportSchema.index({ reportedBy: 1 });
exposureReportSchema.index({ dateOfExposure: -1 });

module.exports = mongoose.model('ExposureReport', exposureReportSchema);
