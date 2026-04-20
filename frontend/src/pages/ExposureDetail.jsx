import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getExposureById, updateExposure } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { format } from 'date-fns';
import ExposureForm from '../components/ExposureForm';
import toast from 'react-hot-toast';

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

export default function ExposureDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [adminForm, setAdminForm] = useState({ status: '', riskLevel: '', adminNotes: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await getExposureById(id);
        setReport(data);
        setAdminForm({ status: data.status, riskLevel: data.riskLevel, adminNotes: data.adminNotes || '' });
      } catch (e) {
        toast.error('Report not found');
        navigate('/exposures');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAdminUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateExposure(id, adminForm);
      setReport(data);
      toast.success('Report updated');
    } catch {
      toast.error('Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex items-center justify-center h-64 text-slate-400">Loading...</div>;
  if (!report) return null;

  if (editing) {
    return (
      <div className="p-6 max-w-3xl mx-auto">
        <h2 className="font-display text-xl font-bold text-slate-100 mb-4">Edit Report</h2>
        <div className="card p-6">
          <ExposureForm initial={report} onSuccess={() => { setEditing(false); navigate(0); }} onCancel={() => setEditing(false)} />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto animate-fade-in">
      {/* Back */}
      <button onClick={() => navigate('/exposures')} className="flex items-center gap-2 text-sm text-slate-400 hover:text-slate-200 mb-4 transition-colors">
        <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
        </svg>
        Back to Records
      </button>

      {/* Header card */}
      <div className="card p-6 mb-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4 justify-between">
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-100 mb-1">{report.exposureType}</h1>
            <p className="text-slate-400 text-sm">{report.department} · {report.location}</p>
            <p className="text-xs text-slate-500 mt-1 font-mono">ID: {report._id}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className={`badge ${severityClass[report.severity]}`}>{report.severity} Severity</span>
            <span className={`badge ${statusClass[report.status]}`}>{report.status}</span>
          </div>
        </div>

        {/* Can edit if owner and pending */}
        {report.reportedBy?._id === user._id && report.status === 'Pending' && (
          <button className="btn-secondary mt-4" onClick={() => setEditing(true)}>
            Edit Report
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Main details */}
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5">
            <h3 className="font-display font-bold text-slate-200 mb-3 text-sm uppercase tracking-wider text-slate-400">Incident Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Date of Exposure', format(new Date(report.dateOfExposure), 'MMMM d, yyyy')],
                ['Reported On', format(new Date(report.createdAt), 'MMM d, yyyy HH:mm')],
                ['Reported By', report.reportedBy?.name || 'Unknown'],
                ['Reporter Role', report.reportedBy?.role?.replace('_',' ') || '-'],
                ['Body Part Affected', report.bodyPartAffected || 'Not specified'],
                ['PPE Used', report.protectiveEquipmentUsed ? '✅ Yes' : '❌ No'],
                ['Patient Involved', report.patientInvolved ? 'Yes' : 'No'],
                ['Witness Present', report.witnessPresent ? `Yes${report.witnessName ? ` (${report.witnessName})` : ''}` : 'No'],
              ].map(([label, value]) => (
                <div key={label}>
                  <div className="text-xs text-slate-500 mb-0.5">{label}</div>
                  <div className="text-slate-200">{value}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold mb-2">Description</h3>
            <p className="text-slate-300 text-sm leading-relaxed">{report.description}</p>
          </div>

          {report.immediateActionTaken && (
            <div className="card p-5">
              <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold mb-2">Immediate Action Taken</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{report.immediateActionTaken}</p>
            </div>
          )}

          {report.adminNotes && (
            <div className="card p-5" style={{ borderColor: 'rgba(14,165,233,0.3)' }}>
              <h3 className="text-sm uppercase tracking-wider text-sky-400 font-bold mb-2">Admin Notes</h3>
              <p className="text-slate-300 text-sm leading-relaxed">{report.adminNotes}</p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Risk info */}
          <div className="card p-5">
            <h3 className="text-sm uppercase tracking-wider text-slate-400 font-bold mb-3">Risk Assessment</h3>
            <div className="text-center py-2">
              <div className={`badge ${severityClass[report.riskLevel] || 'badge-moderate'} text-base px-4 py-2`}>
                {report.riskLevel} Risk
              </div>
            </div>
          </div>

          {/* Admin update panel */}
          {user.role === 'admin' && (
            <div className="card p-5" style={{ borderColor: 'rgba(14,165,233,0.2)' }}>
              <h3 className="text-sm uppercase tracking-wider text-sky-400 font-bold mb-3">Admin Controls</h3>
              <form onSubmit={handleAdminUpdate} className="space-y-3">
                <div>
                  <label className="form-label">Status</label>
                  <select className="input-field text-sm" value={adminForm.status} onChange={e => setAdminForm(f => ({...f, status: e.target.value}))}>
                    {['Pending','Under Review','Resolved','Closed'].map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Risk Level</label>
                  <select className="input-field text-sm" value={adminForm.riskLevel} onChange={e => setAdminForm(f => ({...f, riskLevel: e.target.value}))}>
                    {['Low','Moderate','High','Critical'].map(l => <option key={l} value={l}>{l}</option>)}
                  </select>
                </div>
                <div>
                  <label className="form-label">Notes</label>
                  <textarea className="input-field text-sm" style={{ minHeight: 80, resize: 'vertical' }} value={adminForm.adminNotes} onChange={e => setAdminForm(f => ({...f, adminNotes: e.target.value}))} placeholder="Add admin notes..." />
                </div>
                <button type="submit" className="btn-primary w-full justify-center text-sm" disabled={saving}>
                  {saving ? 'Saving...' : 'Update Report'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
