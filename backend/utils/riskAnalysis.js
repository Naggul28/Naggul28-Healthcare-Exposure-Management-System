/**
 * Risk Analysis Utility
 * Analyzes exposure incidents and generates risk scores + safety recommendations
 */

const SEVERITY_WEIGHTS = {
  Low: 1,
  Moderate: 2,
  High: 3,
  Critical: 5,
};

const EXPOSURE_TYPE_WEIGHTS = {
  'Needlestick Injury': 4,
  'Blood/Body Fluid Contact': 4,
  'Infectious Disease': 5,
  'Chemical Exposure': 3,
  'Radiation Exposure': 3,
  'Splash/Splatter': 2,
  Other: 1,
};

/**
 * Calculate risk score for a department based on incidents
 */
const calculateDepartmentRisk = (incidents) => {
  if (!incidents || incidents.length === 0) return { score: 0, category: 'Low' };

  let totalScore = 0;
  const recentIncidents = incidents.filter((i) => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return new Date(i.dateOfExposure) >= thirtyDaysAgo;
  });

  incidents.forEach((incident) => {
    const severityWeight = SEVERITY_WEIGHTS[incident.severity] || 1;
    const typeWeight = EXPOSURE_TYPE_WEIGHTS[incident.exposureType] || 1;
    const isRecent = recentIncidents.includes(incident) ? 1.5 : 1;
    const noPPE = !incident.protectiveEquipmentUsed ? 1.3 : 1;
    totalScore += severityWeight * typeWeight * isRecent * noPPE;
  });

  const normalizedScore = Math.min(100, Math.round((totalScore / incidents.length) * 10));

  let category;
  if (normalizedScore >= 70) category = 'Critical';
  else if (normalizedScore >= 50) category = 'High';
  else if (normalizedScore >= 25) category = 'Moderate';
  else category = 'Low';

  return { score: normalizedScore, category };
};

/**
 * Generate smart safety recommendations based on patterns
 */
const generateSafetyRecommendations = (incidents, department) => {
  const recommendations = [];

  if (!incidents || incidents.length === 0) {
    return [
      {
        priority: 'Info',
        category: 'General Safety',
        message: 'No incidents recorded. Maintain current safety protocols.',
        action: 'Schedule quarterly safety training refresher.',
      },
    ];
  }

  // Count by type
  const typeCounts = {};
  const severityCounts = { Low: 0, Moderate: 0, High: 0, Critical: 0 };
  let noPPECount = 0;
  let recentCount = 0;

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  incidents.forEach((i) => {
    typeCounts[i.exposureType] = (typeCounts[i.exposureType] || 0) + 1;
    severityCounts[i.severity] = (severityCounts[i.severity] || 0) + 1;
    if (!i.protectiveEquipmentUsed) noPPECount++;
    if (new Date(i.dateOfExposure) >= thirtyDaysAgo) recentCount++;
  });

  // Needlestick pattern
  if (typeCounts['Needlestick Injury'] >= 2) {
    recommendations.push({
      priority: 'High',
      category: 'Equipment & Training',
      message: `${typeCounts['Needlestick Injury']} needlestick incidents detected in ${department}.`,
      action:
        'Mandate safety-engineered sharps device training. Review needle disposal protocols immediately.',
    });
  }

  // Blood/fluid contact
  if (typeCounts['Blood/Body Fluid Contact'] >= 2) {
    recommendations.push({
      priority: 'High',
      category: 'PPE Compliance',
      message: 'Repeated blood/body fluid contact incidents.',
      action:
        'Enforce barrier precaution compliance. Conduct immediate PPE training and availability audit.',
    });
  }

  // Infectious disease pattern
  if (typeCounts['Infectious Disease'] >= 1) {
    recommendations.push({
      priority: 'Critical',
      category: 'Infection Control',
      message: 'Infectious disease exposure recorded.',
      action:
        'Activate infection control review. Assess vaccination status of department staff. Update isolation protocols.',
    });
  }

  // Chemical exposure
  if (typeCounts['Chemical Exposure'] >= 1) {
    recommendations.push({
      priority: 'High',
      category: 'Chemical Safety',
      message: 'Chemical exposure incidents detected.',
      action:
        'Review MSDS sheets availability. Inspect ventilation systems. Mandatory chemical handling training.',
    });
  }

  // Radiation
  if (typeCounts['Radiation Exposure'] >= 1) {
    recommendations.push({
      priority: 'High',
      category: 'Radiation Safety',
      message: 'Radiation exposure incidents reported.',
      action:
        'Audit dosimeter use compliance. Check equipment shielding. Review radiation safety protocols.',
    });
  }

  // No PPE pattern
  if (noPPECount > incidents.length * 0.4) {
    recommendations.push({
      priority: 'Critical',
      category: 'PPE Compliance',
      message: `${Math.round((noPPECount / incidents.length) * 100)}% of incidents occurred without protective equipment.`,
      action:
        'Immediate PPE compliance campaign. Review PPE availability and accessibility. Implement compliance monitoring.',
    });
  }

  // Recent surge
  if (recentCount >= 3) {
    recommendations.push({
      priority: 'High',
      category: 'Incident Surge',
      message: `${recentCount} incidents reported in the last 30 days — potential surge detected.`,
      action:
        'Conduct emergency safety audit. Review recent protocol changes. Schedule departmental safety meeting.',
    });
  }

  // Critical/High severity
  if (severityCounts['Critical'] + severityCounts['High'] > incidents.length * 0.5) {
    recommendations.push({
      priority: 'Critical',
      category: 'Severity Pattern',
      message: 'Majority of incidents rated High or Critical severity.',
      action:
        'Immediate safety review required. Engage occupational health team. Consider temporary workflow adjustments.',
    });
  }

  // General recommendation always added
  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'Low',
      category: 'General Safety',
      message: 'Low incident rate in this department.',
      action: 'Maintain current protocols and schedule regular safety awareness sessions.',
    });
  }

  return recommendations;
};

/**
 * Analyze all departments and return heatmap data
 */
const generateHeatmapData = async (ExposureReport) => {
  const departments = [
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
  ];

  const heatmapData = [];

  for (const dept of departments) {
    const incidents = await ExposureReport.find({ department: dept }).lean();
    const { score, category } = calculateDepartmentRisk(incidents);
    heatmapData.push({
      department: dept,
      riskScore: score,
      riskCategory: category,
      totalIncidents: incidents.length,
      recentIncidents: incidents.filter((i) => {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        return new Date(i.dateOfExposure) >= d;
      }).length,
    });
  }

  return heatmapData;
};

module.exports = {
  calculateDepartmentRisk,
  generateSafetyRecommendations,
  generateHeatmapData,
};
