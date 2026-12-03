import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(() => localStorage.getItem('accessToken'));

  const fetchUser = async (overrideToken, silent = false) => {
    const activeToken = overrideToken || token;
    if (!activeToken) {
      if (!silent) setLoading(false);
      return { success: false, error: 'No token' };
    }
    
    if (!silent) setLoading(true);
    try {
      const res = await authApi.getMe();
      if (res.data.success) {
        setUser(res.data.data);
        return { success: true };
      }
      return { success: false, error: 'Request succeeded but success flag is false' };
    } catch (err) {
      console.error('Auth check failed:', err);
      localStorage.removeItem('accessToken');
      setToken(null);
      setUser(null);
      // Return HTTP error message from backend if available
      const apiError = err.response?.data?.message || err.message;
      return { success: false, error: `API Error: ${err.response?.status} - ${apiError}` };
    } finally {
      if (!silent) setLoading(false);
    }
  };

  // Only run on mount
  useEffect(() => {
    fetchUser();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const login = async (accessToken) => {
    localStorage.setItem('accessToken', accessToken);
    setToken(accessToken);
    return await fetchUser(accessToken);
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (e) {
      // ignore
    }
    localStorage.removeItem('accessToken');
    setToken(null);
    setUser(null);
  };

  const refreshUser = () => fetchUser(undefined, true);

  return (
    <AuthContext.Provider value={{ user, loading, token, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
