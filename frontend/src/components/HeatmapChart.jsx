import { useState } from 'react';

const riskColors = {
  Low: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.4)', text: '#10b981', glow: '0 0 12px rgba(16,185,129,0.3)' },
  Moderate: { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.4)', text: '#f59e0b', glow: '0 0 12px rgba(245,158,11,0.3)' },
  High: { bg: 'rgba(249, 115, 22, 0.18)', border: 'rgba(249, 115, 22, 0.4)', text: '#f97316', glow: '0 0 16px rgba(249,115,22,0.35)' },
  Critical: { bg: 'rgba(239, 68, 68, 0.2)', border: 'rgba(239, 68, 68, 0.5)', text: '#ef4444', glow: '0 0 20px rgba(239,68,68,0.4)' },
};

export default function HeatmapChart({ data }) {
  const [tooltip, setTooltip] = useState(null);

  if (!data || data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-500 text-sm">
        No heatmap data available
      </div>
    );
  }

  return (
    <div>
      {/* Legend */}
      <div className="flex items-center gap-4 mb-4 flex-wrap">
        {Object.entries(riskColors).map(([level, colors]) => (
          <div key={level} className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded" style={{ background: colors.bg, border: `1px solid ${colors.border}` }} />
            <span className="text-xs text-slate-400">{level}</span>
          </div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 relative">
        {data.map((dept) => {
          const colors = riskColors[dept.riskCategory] || riskColors['Low'];
          const barWidth = Math.min(100, dept.riskScore);

          return (
            <div
              key={dept.department}
              className="relative rounded-xl p-3 cursor-pointer transition-all duration-200"
              style={{
                background: colors.bg,
                border: `1px solid ${colors.border}`,
                boxShadow: dept.riskCategory === 'Critical' || dept.riskCategory === 'High' ? colors.glow : 'none',
              }}
              onMouseEnter={() => setTooltip(dept)}
              onMouseLeave={() => setTooltip(null)}
            >
              {/* Pulse for critical */}
              {dept.riskCategory === 'Critical' && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-red-500 animate-ping" />
              )}

              <div className="text-xs font-semibold mb-1" style={{ color: colors.text }}>
                {dept.department}
              </div>
              <div className="text-2xl font-display font-bold" style={{ color: colors.text }}>
                {dept.riskScore}
              </div>
              <div className="text-xs text-slate-400 mb-2">{dept.riskCategory} Risk</div>

              {/* Progress bar */}
              <div className="h-1 rounded-full" style={{ background: 'rgba(255,255,255,0.08)' }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${barWidth}%`, background: colors.text }}
                />
              </div>

              <div className="text-xs text-slate-500 mt-1">
                {dept.totalIncidents} incident{dept.totalIncidents !== 1 ? 's' : ''}
              </div>
            </div>
          );
        })}
      </div>

      {/* Tooltip */}
      {tooltip && (
        <div className="mt-4 card p-4 animate-fade-in">
          <div className="flex items-center justify-between mb-2">
            <h4 className="font-display font-bold text-slate-100">{tooltip.department}</h4>
            <span className={`badge badge-${tooltip.riskCategory.toLowerCase()}`}>{tooltip.riskCategory} Risk</span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div>
              <div className="text-lg font-bold text-sky-400">{tooltip.riskScore}</div>
              <div className="text-xs text-slate-400">Risk Score</div>
            </div>
            <div>
              <div className="text-lg font-bold text-slate-200">{tooltip.totalIncidents}</div>
              <div className="text-xs text-slate-400">Total Incidents</div>
            </div>
            <div>
              <div className="text-lg font-bold text-amber-400">{tooltip.recentIncidents}</div>
              <div className="text-xs text-slate-400">Last 30 Days</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
