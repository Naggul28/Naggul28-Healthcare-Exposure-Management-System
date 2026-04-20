import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateUser, updatePassword } from '../services/api';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['Emergency','ICU','Surgery','Pediatrics','Oncology','Radiology','Laboratory','Pharmacy','General Ward','Outpatient','Administration'];

export default function Profile() {
  const { user, updateUserData } = useAuth();
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState({ name: user.name, email: user.email, department: user.department, phone: user.phone || '', employeeId: user.employeeId || '' });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [saving, setSaving] = useState(false);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await updateUser(user._id, profile);
      updateUserData(data);
      toast.success('Profile updated successfully');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordSave = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) return toast.error('Passwords do not match');
    if (passwords.newPassword.length < 6) return toast.error('Password must be at least 6 characters');
    setSaving(true);
    try {
      await updatePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      toast.success('Password updated successfully');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    } finally {
      setSaving(false);
    }
  };

  const roleColors = { admin: '#ef4444', doctor: '#0ea5e9', nurse: '#f59e0b', lab_technician: '#10b981', hospital_staff: '#64748b' };
  const roleColor = roleColors[user.role] || '#64748b';

  return (
    <div className="p-6 max-w-2xl mx-auto animate-fade-in">
      <h1 className="font-display text-2xl font-bold text-slate-100 mb-6">My Profile</h1>

      {/* Profile header */}
      <div className="card p-6 mb-5 flex items-center gap-5">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-bold text-white flex-shrink-0" style={{ background: `linear-gradient(135deg, ${roleColor}, ${roleColor}80)` }}>
          {user.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <h2 className="font-display text-xl font-bold text-slate-100">{user.name}</h2>
          <p className="text-slate-400 text-sm">{user.email}</p>
          <div className="flex gap-2 mt-2 flex-wrap">
            <span className="badge" style={{ background: `${roleColor}15`, color: roleColor, border: `1px solid ${roleColor}30` }}>
              {user.role?.replace('_', ' ')}
            </span>
            <span className="badge badge-review">{user.department}</span>
            {user.employeeId && <span className="badge badge-closed font-mono">{user.employeeId}</span>}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 mb-5 p-1 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        {['profile', 'security'].map(t => (
          <button key={t} onClick={() => setTab(t)} className={`flex-1 py-2 px-4 rounded-lg text-sm font-semibold transition-all capitalize ${tab === t ? 'bg-sky-500/20 text-sky-400' : 'text-slate-400 hover:text-slate-200'}`}>
            {t === 'profile' ? 'Profile Info' : 'Change Password'}
          </button>
        ))}
      </div>

      {tab === 'profile' && (
        <div className="card p-6">
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Full Name</label>
                <input type="text" className="input-field" value={profile.name} onChange={e => setProfile(p => ({...p, name: e.target.value}))} required />
              </div>
              <div>
                <label className="form-label">Employee ID</label>
                <input type="text" className="input-field" value={profile.employeeId} onChange={e => setProfile(p => ({...p, employeeId: e.target.value}))} />
              </div>
            </div>
            <div>
              <label className="form-label">Email Address</label>
              <input type="email" className="input-field" value={profile.email} onChange={e => setProfile(p => ({...p, email: e.target.value}))} required />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Department</label>
                <select className="input-field" value={profile.department} onChange={e => setProfile(p => ({...p, department: e.target.value}))}>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Phone Number</label>
                <input type="tel" className="input-field" value={profile.phone} onChange={e => setProfile(p => ({...p, phone: e.target.value}))} />
              </div>
            </div>
            <div className="p-3 rounded-lg text-sm text-slate-400" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)' }}>
              <strong className="text-slate-300">Role:</strong> {user.role?.replace('_', ' ')} &nbsp;·&nbsp;
              <span className="text-slate-500 text-xs">Role changes require admin approval</span>
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>
      )}

      {tab === 'security' && (
        <div className="card p-6">
          <form onSubmit={handlePasswordSave} className="space-y-4">
            <div>
              <label className="form-label">Current Password</label>
              <input type="password" className="input-field" placeholder="••••••••" value={passwords.currentPassword} onChange={e => setPasswords(p => ({...p, currentPassword: e.target.value}))} required />
            </div>
            <div>
              <label className="form-label">New Password</label>
              <input type="password" className="input-field" placeholder="Min. 6 characters" value={passwords.newPassword} onChange={e => setPasswords(p => ({...p, newPassword: e.target.value}))} required minLength={6} />
            </div>
            <div>
              <label className="form-label">Confirm New Password</label>
              <input type="password" className="input-field" placeholder="Repeat new password" value={passwords.confirmPassword} onChange={e => setPasswords(p => ({...p, confirmPassword: e.target.value}))} required />
            </div>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Updating...' : 'Update Password'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
