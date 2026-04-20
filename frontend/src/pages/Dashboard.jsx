import { useEffect, useState } from 'react';
import { getDashboardStats, getHeatmapData, getAllRecommendations } from '../services/api';
import { useAuth } from '../context/AuthContext';
import HeatmapChart from '../components/HeatmapChart';
import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import toast from 'react-hot-toast';

const COLORS = ['#0ea5e9','#06b6d4','#10b981','#f59e0b','#f97316','#ef4444','#8b5cf6'];
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

const priorityColors = { Critical: '#ef4444', High: '#f97316', Low: '#10b981', Info: '#0ea5e9' };
const statusBadgeVariant = {
  Pending: 'pending',
  'Under Review': 'review',
  'Action Required': 'review',
  Resolved: 'resolved',
  Completed: 'resolved',
  Closed: 'closed',
};

function StatCard({ label, value, sub, icon, color }) {
  return (
    <div className="card p-5 animate-fade-in" style={{ borderColor: `${color}30` }}>
      <div className="flex items-center justify-between mb-3">
        <span className="text-2xl">{icon}</span>
        <span className="text-xs font-mono px-2 py-1 rounded-md" style={{ background: `${color}15`, color }}>{sub}</span>
      </div>
      <div className="text-3xl font-display font-bold mb-1" style={{ color }}>{value}</div>
      <div className="text-sm text-slate-400">{label}</div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [heatmap, setHeatmap] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getDashboardStats();
        setStats(data);
        if (user.role === 'admin') {
          const [hm, recs] = await Promise.all([getHeatmapData(), getAllRecommendations()]);
          setHeatmap(hm.data);
          setRecommendations(recs.data);
        }
      } catch (e) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user.role]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3 text-slate-400">
          <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading dashboard...
        </div>
      </div>
    );
  }

  // Format monthly trend
  const trendData = (stats?.monthlyTrend || []).map(m => ({
    name: `${MONTH_NAMES[m._id.month - 1]} ${m._id.year}`,
    incidents: m.count,
  }));

  const typeData = (stats?.byType || []).map(t => ({ name: t._id, value: t.count }));
  const deptData = (stats?.byDepartment || []).slice(0, 8).map(d => ({ name: d._id, count: d.count }));

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-100">
          {user.role === 'admin' ? 'System Overview' : 'My Dashboard'}
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Welcome back, <span className="text-sky-400">{user.name}</span> · {user.department}
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Incidents" value={stats?.totalIncidents ?? 0} icon="📊" color="#0ea5e9" sub="All Time" />
        <StatCard label="Pending Review" value={stats?.pendingCount ?? 0} icon="⏳" color="#f59e0b" sub="Needs Action" />
        <StatCard label="Resolved Cases" value={stats?.resolvedCount ?? 0} icon="✅" color="#10b981" sub="Completed" />
        <StatCard label="Critical Cases" value={stats?.criticalCount ?? 0} icon="🚨" color="#ef4444" sub="Urgent" />
      </div>

      {user.role === 'admin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Exposure by type (pie) */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-slate-200 mb-4">Exposure Types</h3>
            {typeData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={typeData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name.split(' ')[0]} ${(percent*100).toFixed(0)}%`} labelLine={false} fontSize={11}>
                    {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(99,179,237,0.2)', borderRadius: '8px', color: '#f1f5f9' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : <div className="text-center text-slate-500 py-12">No data available</div>}
          </div>

          {/* By department (bar) */}
          <div className="card p-5">
            <h3 className="font-display font-bold text-slate-200 mb-4">Incidents by Department</h3>
            {deptData.length > 0 ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptData} margin={{ left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" />
                  <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} angle={-30} textAnchor="end" height={50} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(99,179,237,0.2)', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Bar dataKey="count" fill="#0ea5e9" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : <div className="text-center text-slate-500 py-12">No data available</div>}
          </div>
        </div>
      )}

      {/* Monthly trend */}
      <div className="card p-5">
        <h3 className="font-display font-bold text-slate-200 mb-4">Incident Trend — Last 6 Months</h3>
        {trendData.length > 0 ? (
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(99,179,237,0.08)" />
              <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(99,179,237,0.2)', borderRadius: '8px', color: '#f1f5f9' }} />
              <Line type="monotone" dataKey="incidents" stroke="#0ea5e9" strokeWidth={2} dot={{ fill: '#0ea5e9', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center text-slate-500 py-8 text-sm">No trend data available yet</div>
        )}
      </div>

      {/* Heatmap (admin only) */}
      {user.role === 'admin' && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🗺️</span>
            <div>
              <h3 className="font-display font-bold text-slate-200">Exposure Risk Heatmap</h3>
              <p className="text-xs text-slate-400">Department-level risk visualization based on incident patterns</p>
            </div>
          </div>
          <HeatmapChart data={heatmap} />
        </div>
      )}

      {/* Smart Recommendations (admin only) */}
      {user.role === 'admin' && recommendations.length > 0 && (
        <div className="card p-5">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-lg">🧠</span>
            <div>
              <h3 className="font-display font-bold text-slate-200">Smart Safety Recommendations</h3>
              <p className="text-xs text-slate-400">AI-analyzed patterns and suggested interventions</p>
            </div>
          </div>
          <div className="space-y-3">
            {recommendations.flatMap(dept =>
              dept.recommendations.map((rec, i) => (
                <div key={`${dept.department}-${i}`} className="flex gap-3 p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
                  <div className="flex-shrink-0 mt-0.5">
                    <span className="badge" style={{ background: `${priorityColors[rec.priority]}15`, color: priorityColors[rec.priority], border: `1px solid ${priorityColors[rec.priority]}30` }}>
                      {rec.priority}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-semibold text-sky-400">{dept.department}</span>
                      <span className="text-xs text-slate-500">·</span>
                      <span className="text-xs text-slate-500">{rec.category}</span>
                    </div>
                    <p className="text-sm text-slate-300 mb-1">{rec.message}</p>
                    <p className="text-xs text-slate-500"><strong className="text-slate-400">Action:</strong> {rec.action}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Recent reports */}
      {stats?.recentReports?.length > 0 && (
        <div className="card p-5">
          <h3 className="font-display font-bold text-slate-200 mb-4">Recent Reports</h3>
          <div className="space-y-2">
            {stats.recentReports.map(r => (
              <div key={r._id} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-white/3 transition-colors" style={{ borderBottom: '1px solid var(--border)' }}>
                <div>
                  <span className="text-sm text-slate-200">{r.exposureType}</span>
                  <span className="text-xs text-slate-500 ml-2">· {r.department}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`badge badge-${r.severity.toLowerCase()}`}>{r.severity}</span>
                  <span className={`badge badge-${statusBadgeVariant[r.status] || 'review'}`}>{r.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
