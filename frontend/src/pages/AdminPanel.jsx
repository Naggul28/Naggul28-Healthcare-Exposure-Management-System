import { useEffect, useState } from 'react';
import { getUsers, toggleUserStatus, deleteUser } from '../services/api';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const roleLabels = { admin: 'Admin', doctor: 'Doctor', nurse: 'Nurse', lab_technician: 'Lab Tech', hospital_staff: 'Staff' };
const roleBadge = { admin: 'badge-critical', doctor: 'badge-review', nurse: 'badge-moderate', lab_technician: 'badge-low', hospital_staff: 'badge-closed' };

export default function AdminPanel() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');
  const [page, setPage] = useState(1);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 15 };
      if (search) params.search = search;
      if (role) params.role = role;
      const { data } = await getUsers(params);
      setUsers(data.users);
      setTotal(data.total);
    } catch {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchUsers(); }, [page, role]);
  useEffect(() => {
    const t = setTimeout(fetchUsers, 400);
    return () => clearTimeout(t);
  }, [search]);

  const handleToggle = async (id) => {
    try {
      await toggleUserStatus(id);
      toast.success('User status updated');
      fetchUsers();
    } catch {
      toast.error('Failed to update user');
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteUser(id);
      toast.success('User deleted');
      setConfirmDelete(null);
      fetchUsers();
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed to delete user');
    }
  };

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-slate-100">Admin Panel</h1>
        <p className="text-slate-400 text-sm mt-1">Manage healthcare staff accounts — {total} total users</p>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-5 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by name, email, employee ID..."
          className="input-field flex-1 text-sm"
          value={search}
          onChange={e => { setSearch(e.target.value); setPage(1); }}
        />
        <select className="input-field sm:w-44 text-sm" value={role} onChange={e => { setRole(e.target.value); setPage(1); }}>
          <option value="">All Roles</option>
          {Object.entries(roleLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Department</th>
                <th>Status</th>
                <th>Joined</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={7} className="text-center py-10 text-slate-400">Loading users...</td></tr>
              ) : users.length === 0 ? (
                <tr><td colSpan={7} className="text-center py-10 text-slate-500">No users found</td></tr>
              ) : users.map(u => (
                <tr key={u._id}>
                  <td>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-sky-700 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                        {u.name?.[0]?.toUpperCase()}
                      </div>
                      <div>
                        <div className="font-medium text-slate-200 text-sm">{u.name}</div>
                        {u.employeeId && <div className="text-xs text-slate-500 font-mono">{u.employeeId}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="text-slate-400 text-sm">{u.email}</td>
                  <td><span className={`badge ${roleBadge[u.role]}`}>{roleLabels[u.role]}</span></td>
                  <td className="text-slate-300 text-sm">{u.department}</td>
                  <td>
                    <span className={`badge ${u.isActive ? 'badge-resolved' : 'badge-closed'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="text-slate-400 text-xs">{format(new Date(u.createdAt), 'MMM d, yyyy')}</td>
                  <td>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggle(u._id)}
                        className={`text-xs px-3 py-1.5 rounded-lg font-medium transition-all ${u.isActive ? 'bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/20'}`}
                      >
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        onClick={() => setConfirmDelete(u)}
                        className="text-xs px-2 py-1.5 rounded-lg text-red-400 hover:bg-red-500/10 border border-red-500/20 transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination */}
      {total > 15 && (
        <div className="flex items-center justify-center gap-2 mt-4">
          <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1} className="btn-secondary py-2 px-3 disabled:opacity-40">← Prev</button>
          <span className="text-sm text-slate-400 px-3">Page {page} of {Math.ceil(total/15)}</span>
          <button onClick={() => setPage(p => p+1)} disabled={page >= Math.ceil(total/15)} className="btn-secondary py-2 px-3 disabled:opacity-40">Next →</button>
        </div>
      )}

      {/* Confirm delete modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center px-4">
          <div className="card p-6 max-w-sm w-full animate-fade-in">
            <h3 className="font-display text-lg font-bold text-slate-100 mb-2">Confirm Delete</h3>
            <p className="text-slate-400 text-sm mb-5">
              Are you sure you want to permanently delete <strong className="text-slate-200">{confirmDelete.name}</strong>? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button className="btn-danger flex-1 justify-center" onClick={() => handleDelete(confirmDelete._id)}>
                Delete User
              </button>
              <button className="btn-secondary flex-1 justify-center" onClick={() => setConfirmDelete(null)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
