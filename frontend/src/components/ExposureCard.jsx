import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const severityClass = {
  Low: 'badge-low',
  Medium: 'badge-moderate',
  Moderate: 'badge-moderate',
  High: 'badge-high',
  Critical: 'badge-critical',
};

const statusClass = {
  Pending: 'badge-pending',
  'Under Review': 'badge-review',
  'Action Required': 'badge-review',
  Resolved: 'badge-resolved',
  Completed: 'badge-resolved',
  Closed: 'badge-closed',
};

const typeIcons = {
  'Needlestick Injury': '🩸',
  'Blood/Body Fluid Contact': '💉',
  'Infectious Disease': '🦠',
  'Chemical Exposure': '⚗️',
  'Radiation Exposure': '☢️',
  'Splash/Splatter': '💧',
  Other: '⚠️',
};

export default function ExposureCard({ report, onUpdate, isAdmin }) {
  const navigate = useNavigate();

  return (
    <div
      className="card p-4 hover:border-sky-500/30 transition-all duration-200 cursor-pointer animate-fade-in"
      onClick={() => navigate(`/exposures/${report._id}`)}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xl">{typeIcons[report.exposureType] || '⚠️'}</span>
          <div>
            <h3 className="font-semibold text-sm text-slate-200 leading-tight">{report.exposureType}</h3>
            <p className="text-xs text-slate-400">{report.department} • {report.location}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1 flex-shrink-0">
          <span className={`badge ${severityClass[report.severity]}`}>{report.severity}</span>
          <span className={`badge ${statusClass[report.status]}`}>{report.status}</span>
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-slate-400 line-clamp-2 mb-3">
        {report.description}
      </p>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-slate-500 pt-2" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex items-center gap-1">
          <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5" />
          </svg>
          {format(new Date(report.dateOfExposure), 'MMM dd, yyyy')}
        </div>
        {isAdmin && (
          <span className="text-slate-500">
            {report.reportedBy?.name || 'Unknown'}
          </span>
        )}
        <div className="flex items-center gap-1 text-sky-400">
          <span>View</span>
          <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
          </svg>
        </div>
      </div>
    </div>
  );
}
