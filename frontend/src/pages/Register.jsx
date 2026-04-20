import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['Emergency','ICU','Surgery','Pediatrics','Oncology','Radiology','Laboratory','Pharmacy','General Ward','Outpatient','Administration'];
const ROLES = [
  { value: 'doctor', label: 'Doctor' },
  { value: 'nurse', label: 'Nurse' },
  { value: 'lab_technician', label: 'Laboratory Technician' },
  { value: 'hospital_staff', label: 'Hospital Staff' },
];

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', role: '', department: '', employeeId: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      return toast.error('Passwords do not match');
    }
    if (form.password.length < 6) {
      return toast.error('Password must be at least 6 characters');
    }
    setLoading(true);
    try {
      const { confirmPassword, ...data } = form;
      // Strip empty optional fields so sparse unique indexes work correctly
      if (!data.employeeId) delete data.employeeId;
      if (!data.phone) delete data.phone;
      await register(data);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-8 relative overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'linear-gradient(rgba(14,165,233,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.5) 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
      <div className="absolute top-1/3 right-1/4 w-80 h-80 rounded-full opacity-8" style={{ background: 'radial-gradient(circle, #06b6d4, transparent 70%)' }} />

      <div className="w-full max-w-lg relative z-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4" style={{ background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)' }}>
            <svg width="28" height="28" fill="white" viewBox="0 0 24 24">
              <path d="M19 3H5a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2V5a2 2 0 00-2-2zm-7 14h-2v-4H6v-2h4V7h2v4h4v2h-4v4z"/>
            </svg>
          </div>
          <h1 className="font-display text-3xl font-bold text-gradient mb-1">Create Account</h1>
          <p className="text-slate-400 text-sm">Healthcare EMS — Staff Registration</p>
        </div>

        <div className="card p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Full Name *</label>
                <input type="text" className="input-field" placeholder="Dr. Jane Smith" value={form.name} onChange={set('name')} required />
              </div>
              <div>
                <label className="form-label">Employee ID</label>
                <input type="text" className="input-field" placeholder="EMP001" value={form.employeeId} onChange={set('employeeId')} />
              </div>
            </div>

            <div>
              <label className="form-label">Email Address *</label>
              <input type="email" className="input-field" placeholder="you@hospital.com" value={form.email} onChange={set('email')} required />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Role *</label>
                <select className="input-field" value={form.role} onChange={set('role')} required>
                  <option value="">Select role...</option>
                  {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </div>
              <div>
                <label className="form-label">Department *</label>
                <select className="input-field" value={form.department} onChange={set('department')} required>
                  <option value="">Select department...</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
            </div>

            <div>
              <label className="form-label">Phone Number</label>
              <input type="tel" className="input-field" placeholder="+1 234 567 8900" value={form.phone} onChange={set('phone')} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="form-label">Password *</label>
                <input type="password" className="input-field" placeholder="Min. 6 characters" value={form.password} onChange={set('password')} required minLength={6} />
              </div>
              <div>
                <label className="form-label">Confirm Password *</label>
                <input type="password" className="input-field" placeholder="Repeat password" value={form.confirmPassword} onChange={set('confirmPassword')} required />
              </div>
            </div>

            <button type="submit" className="btn-primary w-full justify-center mt-2" disabled={loading}>
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-slate-400 mt-5">
            Already registered?{' '}
            <Link to="/login" className="text-sky-400 hover:text-sky-300 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
