import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import * as authService from '../services/authService';
import { api, setAccessToken } from '../services/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // On hard refresh, in-memory access token is empty.
        // Refresh first (via httpOnly cookie), then call /me.
        try {
          const refreshRes = await api.post('/auth/refresh-token');
          const token = refreshRes?.data?.data?.accessToken;
          if (token) setAccessToken(token);
        } catch (_refreshErr) {
          // Ignore and still try /me; interceptor may handle token refresh.
        }

        const res = await authService.me();
        if (!cancelled) setUser(res.data.user);
      } catch (_e) {
        // Fail closed only after refresh + me both failed.
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      user,
      isLoading,
      async login(payload) {
        const res = await authService.login(payload);
        setUser(res.data.user);
        return res;
      },
      async register(payload) {
        const res = await authService.register(payload);
        setUser(res.data.user);
        return res;
      },
      async logout() {
        try {
          await authService.logout();
        } finally {
          setUser(null);
          toast.success('Logged out');
        }
      },
      async refreshUser() {
        try {
          const res = await authService.me();
          setUser(res.data.user);
        } catch (_e) { /* ignore */ }
      },
      setUser
    }),
    [user, isLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}

