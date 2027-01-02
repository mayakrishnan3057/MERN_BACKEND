import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, getAdminToken, setAdminToken } from '../lib/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [checking, setChecking] = useState(() => Boolean(getAdminToken()));

  useEffect(() => {
    const token = getAdminToken();
    if (!token) {
      setChecking(false);
      return;
    }
    apiRequest('/api/auth/me')
      .then((res) => {
        if (res.authenticated) setAdmin(res.user);
        else {
          setAdminToken('');
          setAdmin(null);
        }
      })
      .catch(() => {
        setAdminToken('');
        setAdmin(null);
      })
      .finally(() => setChecking(false));
  }, []);

  const login = useCallback(async (username, password) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { username, password },
    });
    setAdminToken(res.token);
    setAdmin(res.user);
    return res.user;
  }, []);

  const logout = useCallback(() => {
    setAdminToken('');
    setAdmin(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        admin,
        isAdmin: Boolean(admin),
        checking,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
