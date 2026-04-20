import { useState } from 'react';
import { createExposure, updateExposure } from '../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';

const DEPARTMENTS = ['Emergency','ICU','Surgery','Pediatrics','Oncology','Radiology','Laboratory','Pharmacy','General Ward','Outpatient','Administration'];
const EXPOSURE_TYPES = ['Needlestick Injury','Blood/Body Fluid Contact','Infectious Disease','Chemical Exposure','Radiation Exposure','Splash/Splatter','Other'];
const SEVERITIES = ['Low','Moderate','High','Critical'];

export default function ExposureForm({ initial, onSuccess, onCancel }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    exposureType: initial?.exposureType || '',
    department: initial?.department || user?.department || '',
    location: initial?.location || '',
    dateOfExposure: initial?.dateOfExposure ? initial.dateOfExposure.split('T')[0] : new Date().toISOString().split('T')[0],
    description: initial?.description || '',
    severity: initial?.severity || '',
    bodyPartAffected: initial?.bodyPartAffected || '',
    protectiveEquipmentUsed: initial?.protectiveEquipmentUsed || false,
    immediateActionTaken: initial?.immediateActionTaken || '',
    patientInvolved: initial?.patientInvolved || false,
    witnessPresent: initial?.witnessPresent || false,
    witnessName: initial?.witnessName || '',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (initial?._id) {
        await updateExposure(initial._id, form);
        toast.success('Report updated successfully');
      } else {
        await createExposure(form);
        toast.success('Exposure report submitted successfully');
      }
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Row 1 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Exposure Type *</label>
          <select name="exposureType" value={form.exposureType} onChange={handleChange} className="input-field" required>
            <option value="">Select type...</option>
            {EXPOSURE_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Severity Level *</label>
          <select name="severity" value={form.severity} onChange={handleChange} className="input-field" required>
            <option value="">Select severity...</option>
            {SEVERITIES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
      </div>

      {/* Row 2 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Department *</label>
          <select name="department" value={form.department} onChange={handleChange} className="input-field" required>
            <option value="">Select department...</option>
            {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
          </select>
        </div>
        <div>
          <label className="form-label">Date of Exposure *</label>
          <input type="date" name="dateOfExposure" value={form.dateOfExposure} onChange={handleChange} className="input-field" required max={new Date().toISOString().split('T')[0]} />
        </div>
      </div>

      {/* Location */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="form-label">Specific Location *</label>
          <input type="text" name="location" value={form.location} onChange={handleChange} className="input-field" placeholder="e.g., Room 203, Operating Theatre 2" required />
        </div>
        <div>
          <label className="form-label">Body Part Affected</label>
          <input type="text" name="bodyPartAffected" value={form.bodyPartAffected} onChange={handleChange} className="input-field" placeholder="e.g., Left hand, index finger" />
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="form-label">Incident Description *</label>
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          className="input-field"
          style={{ minHeight: '100px', resize: 'vertical' }}
          placeholder="Describe in detail what happened, including the circumstances and any contributing factors..."
          required
          minLength={10}
        />
      </div>

      {/* Immediate action */}
      <div>
        <label className="form-label">Immediate Action Taken</label>
        <textarea
          name="immediateActionTaken"
          value={form.immediateActionTaken}
          onChange={handleChange}
          className="input-field"
          style={{ minHeight: '70px', resize: 'vertical' }}
          placeholder="Describe any immediate steps taken (wound care, washing, reporting to supervisor, etc.)"
        />
      </div>

      {/* Checkboxes */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { name: 'protectiveEquipmentUsed', label: 'PPE Was Used' },
          { name: 'patientInvolved', label: 'Patient Involved' },
          { name: 'witnessPresent', label: 'Witness Present' },
        ].map(({ name, label }) => (
          <label key={name} className="flex items-center gap-3 p-3 rounded-lg cursor-pointer" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border)' }}>
            <input
              type="checkbox"
              name={name}
              checked={form[name]}
              onChange={handleChange}
              className="w-4 h-4 rounded accent-sky-500"
            />
            <span className="text-sm text-slate-300">{label}</span>
          </label>
        ))}
      </div>

      {/* Witness name */}
      {form.witnessPresent && (
        <div>
          <label className="form-label">Witness Name</label>
          <input type="text" name="witnessName" value={form.witnessName} onChange={handleChange} className="input-field" placeholder="Full name of witness" />
        </div>
      )}

      {/* Severity warning */}
      {(form.severity === 'Critical' || form.severity === 'High') && (
        <div className="flex items-start gap-3 p-3 rounded-lg" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)' }}>
          <span className="text-red-400 text-lg flex-shrink-0">⚠️</span>
          <p className="text-sm text-red-300">
            <strong>{form.severity} severity</strong> — Please notify your supervisor immediately and seek medical evaluation as required by hospital protocol.
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <>
              <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Submitting...
            </>
          ) : (
            <>{initial ? 'Update Report' : 'Submit Report'}</>
          )}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
