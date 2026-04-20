import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Attach token to every request
api.interceptors.request.use((config) => {
  const user = JSON.parse(localStorage.getItem('ems_user') || 'null');
  if (user?.token) {
    config.headers.Authorization = `Bearer ${user.token}`;
  }
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('ems_user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// ─── Auth ─────────────────────────────────────────────────────────
export const login = (data) => api.post('/auth/login', data);
export const register = (data) => api.post('/auth/register', data);
export const getMe = () => api.get('/auth/me');
export const updatePassword = (data) => api.put('/auth/password', data);

// ─── Exposures ────────────────────────────────────────────────────
export const getExposures = (params) => api.get('/exposures', { params });
export const getMyExposures = () => api.get('/exposures/my');
export const getExposureById = (id) => api.get(`/exposures/${id}`);
export const createExposure = (data) => api.post('/exposures', data);
export const updateExposure = (id, data) => api.put(`/exposures/${id}`, data);
export const deleteExposure = (id) => api.delete(`/exposures/${id}`);
export const getDepartmentRecommendations = (dept) =>
  api.get(`/exposures/recommendations/${encodeURIComponent(dept)}`);

// ─── Users ────────────────────────────────────────────────────────
export const getUsers = (params) => api.get('/users', { params });
export const getUserById = (id) => api.get(`/users/${id}`);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const toggleUserStatus = (id) => api.put(`/users/${id}/toggle-status`);
export const deleteUser = (id) => api.delete(`/users/${id}`);

// ─── Dashboard ────────────────────────────────────────────────────
export const getDashboardStats = () => api.get('/dashboard/stats');
export const getHeatmapData = () => api.get('/dashboard/heatmap');
export const getAllRecommendations = () => api.get('/dashboard/recommendations');

export default api;
