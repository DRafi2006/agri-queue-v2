import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [farmer, setFarmer] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedToken = localStorage.getItem('agriqueue_token');
    const savedFarmer = localStorage.getItem('agriqueue_farmer');
    if (savedToken && savedFarmer) {
      try { setFarmer(JSON.parse(savedFarmer)); setToken(savedToken); } catch { localStorage.removeItem('agriqueue_farmer'); }
    }
    setLoading(false);
  }, []);

  const login = async (mobile) => {
    const res = await api.post('/auth/login', { mobile });
    return res.data;
  };

  const verifyOtp = async (mobile, otp) => {
    const res = await api.post('/auth/verify-otp', { mobile, otp });
    if (res.data.success) {
      setToken(res.data.token);
      setFarmer(res.data.farmer);
      localStorage.setItem('agriqueue_token', res.data.token);
      localStorage.setItem('agriqueue_farmer', JSON.stringify(res.data.farmer));
    }
    return res.data;
  };

  const logout = () => {
    setToken(null);
    setFarmer(null);
    localStorage.removeItem('agriqueue_token');
    localStorage.removeItem('agriqueue_farmer');
    sessionStorage.removeItem('agriqueue_booking_draft');
    // Shared phones are common: never leave one farmer's offline tokens behind for the next.
    window.caches?.delete('api-cache');
  };

  const updateFarmer = (data) => {
    setFarmer(data);
    localStorage.setItem('agriqueue_farmer', JSON.stringify(data));
  };

  /** Changes one or two fields without undoing a change made a moment earlier. */
  const patchFarmer = (patch) => setFarmer((old) => {
    if (!old) return old;
    const data = { ...old, ...patch };
    localStorage.setItem('agriqueue_farmer', JSON.stringify(data));
    return data;
  });

  return (
    <AuthContext.Provider value={{ farmer, token, loading, login, verifyOtp, logout, updateFarmer, patchFarmer, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
