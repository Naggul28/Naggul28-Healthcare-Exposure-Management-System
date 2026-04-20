import { createContext, useContext, useState, useEffect } from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('ems_user')) || null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const verify = async () => {
      if (user?.token) {
        try {
          const { data } = await getMe();
          setUser((prev) => ({ ...prev, ...data }));
        } catch {
          logout();
        }
      }
      setLoading(false);
    };
    verify();
  }, []);

  const login = async (credentials) => {
    const { data } = await apiLogin(credentials);
    setUser(data);
    localStorage.setItem('ems_user', JSON.stringify(data));
    return data;
  };

  const register = async (userData) => {
    const { data } = await apiRegister(userData);
    setUser(data);
    localStorage.setItem('ems_user', JSON.stringify(data));
    return data;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('ems_user');
  };

  const updateUserData = (updates) => {
    const updated = { ...user, ...updates };
    setUser(updated);
    localStorage.setItem('ems_user', JSON.stringify(updated));
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUserData, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export default AuthContext;
