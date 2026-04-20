import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const roleColors = {
  admin: 'badge-critical',
  doctor: 'badge-review',
  nurse: 'badge-moderate',
  lab_technician: 'badge-low',
  hospital_staff: 'badge-closed',
};

const roleLabels = {
  admin: 'Admin',
  doctor: 'Doctor',
  nurse: 'Nurse',
  lab_technician: 'Lab Tech',
  hospital_staff: 'Staff',
};

export default function Navbar({ toggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="glass sticky top-0 z-40 flex items-center justify-between px-6 py-3" style={{ borderBottom: '1px solid var(--border)' }}>
      {/* Left: hamburger + title */}
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-lg hover:bg-white/5 transition-colors lg:hidden"
        >
          <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden sm:flex items-center gap-2 text-sm text-slate-400">
          <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
          </svg>
          <span>Healthcare EMS</span>
        </div>
      </div>

      {/* Right: user info */}
      <div className="flex items-center gap-3">
        <div className="hidden md:flex flex-col items-end">
          <span className="text-sm font-semibold text-slate-200">{user?.name}</span>
          <span className="text-xs text-slate-400">{user?.department}</span>
        </div>
        <span className={`badge hidden sm:inline-flex ${roleColors[user?.role] || 'badge-closed'}`}>
          {roleLabels[user?.role] || user?.role}
        </span>
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500 to-sky-600 flex items-center justify-center text-white text-sm font-bold">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <button onClick={handleLogout} className="btn-secondary py-2 px-3 text-xs">
          <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
          </svg>
          Logout
        </button>
      </div>
    </nav>
  );
}
