import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getExposures } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ExposureCard from '../components/ExposureCard';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['','Emergency','ICU','Surgery','Pediatrics','Oncology','Radiology','Laboratory','Pharmacy','General Ward','Outpatient','Administration'];
const STATUSES = ['','Pending','Under Review','Resolved','Closed'];
const SEVERITIES = ['','Low','Moderate','High','Critical'];
const TYPES = ['','Needlestick Injury','Blood/Body Fluid Contact','Infectious Disease','Chemical Exposure','Radiation Exposure','Splash/Splatter','Other'];

export default function ExposureList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ department: '', status: '', severity: '', exposureType: '' });
  const [view, setView] = useState('grid');

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 12, ...Object.fromEntries(Object.entries(filters).filter(([,v]) => v)) };
      const { data } = await getExposures(params);
      setReports(data.reports);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [page, filters]);

  const setFilter = (key) => (e) => { setFilters(f => ({ ...f, [key]: e.target.value })); setPage(1); };

  return (
    <div className="p-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-100">Exposure Records</h1>
          <p className="text-slate-400 text-sm mt-1">{total} total record{total !== 1 ? 's' : ''}</p>
        </div>
        <button className="btn-primary" onClick={() => navigate('/report')}>
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
          </svg>
          New Report
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {user.role === 'admin' && (
            <select className="input-field text-sm" value={filters.department} onChange={setFilter('department')}>
              <option value="">All Departments</option>
              {DEPARTMENTS.slice(1).map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          )}
          <select className="input-field text-sm" value={filters.status} onChange={setFilter('status')}>
            <option value="">All Status</option>
            {STATUSES.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input-field text-sm" value={filters.severity} onChange={setFilter('severity')}>
            <option value="">All Severity</option>
            {SEVERITIES.slice(1).map(s => <option key={s} value={s}>{s}</option>)}
          </select>
          <select className="input-field text-sm" value={filters.exposureType} onChange={setFilter('exposureType')}>
            <option value="">All Types</option>
            {TYPES.slice(1).map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex items-center justify-center h-48 text-slate-400">
          <svg className="animate-spin w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          Loading...
        </div>
      ) : reports.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">📋</div>
          <h3 className="font-display text-lg font-bold text-slate-300 mb-2">No Reports Found</h3>
          <p className="text-slate-500 text-sm mb-5">No exposure records match your current filters.</p>
          <button className="btn-primary" onClick={() => navigate('/report')}>Report an Incident</button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {reports.map(r => (
            <ExposureCard key={r._id} report={r} isAdmin={user.role === 'admin'} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {total > 12 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} className="btn-secondary py-2 px-3 disabled:opacity-40">
            ← Prev
          </button>
          <span className="text-sm text-slate-400 px-4">Page {page} of {Math.ceil(total/12)}</span>
          <button onClick={() => setPage(p => p+1)} disabled={page >= Math.ceil(total/12)} className="btn-secondary py-2 px-3 disabled:opacity-40">
            Next →
          </button>
        </div>
      )}
    </div>
  );
}
