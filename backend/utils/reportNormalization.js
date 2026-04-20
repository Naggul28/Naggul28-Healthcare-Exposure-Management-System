const STATUS_ALIASES = Object.freeze({
  'Action Required': 'Under Review',
  Completed: 'Resolved',
});

const RISK_LEVEL_ALIASES = Object.freeze({
  Medium: 'Moderate',
});

const REPORT_STATUSES = Object.freeze(['Pending', 'Under Review', 'Resolved', 'Closed']);
const REPORT_RISK_LEVELS = Object.freeze(['Low', 'Moderate', 'High', 'Critical']);

const normalizeStatus = (status) => STATUS_ALIASES[status] || status;

const normalizeRiskLevel = (riskLevel) => RISK_LEVEL_ALIASES[riskLevel] || riskLevel;

const buildStatusFilter = (status) => {
  const normalized = normalizeStatus(status);

  if (!normalized) {
    return normalized;
  }

  const matches = [normalized];

  if (normalized === 'Under Review') {
    matches.push('Action Required');
  }

  if (normalized === 'Resolved') {
    matches.push('Completed');
  }

  return matches.length === 1 ? normalized : { $in: matches };
};

const normalizeReportPayload = (payload = {}) => {
  const normalized = { ...payload };

  if (typeof normalized.status === 'string') {
    normalized.status = normalizeStatus(normalized.status);
  }

  if (typeof normalized.riskLevel === 'string') {
    normalized.riskLevel = normalizeRiskLevel(normalized.riskLevel);
  }

  return normalized;
};

const normalizeReportForResponse = (report) => {
  if (!report) {
    return report;
  }

  const normalized = { ...report };

  if (typeof normalized.status === 'string') {
    normalized.status = normalizeStatus(normalized.status);
  }

  if (typeof normalized.riskLevel === 'string') {
    normalized.riskLevel = normalizeRiskLevel(normalized.riskLevel);
  }

  return normalized;
};

const mergeStatusBuckets = (rows = []) => {
  const counts = new Map();

  rows.forEach(({ _id, count }) => {
    const status = normalizeStatus(_id);
    counts.set(status, (counts.get(status) || 0) + count);
  });

  return REPORT_STATUSES.filter((status) => counts.has(status)).map((status) => ({
    _id: status,
    count: counts.get(status),
  }));
};

module.exports = {
  REPORT_RISK_LEVELS,
  REPORT_STATUSES,
  buildStatusFilter,
  mergeStatusBuckets,
  normalizeReportForResponse,
  normalizeReportPayload,
  normalizeRiskLevel,
  normalizeStatus,
};
