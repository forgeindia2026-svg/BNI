import React, { createContext, useContext, useEffect, useState } from 'react';
import { api, tokenStorage } from '../services/api';
import type { ApiResponse, AuthResponse, UserProfile } from '../types/auth';

const USER_CACHE_KEY = 'bni_user_profile';

function readCachedUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<UserProfile>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const hasToken = !!tokenStorage.getAccess();
  const [user, setUser] = useState<UserProfile | null>(() => (hasToken ? readCachedUser() : null));
  const [loading, setLoading] = useState(() => hasToken && !readCachedUser());

  useEffect(() => {
    const token = tokenStorage.getAccess();
    if (!token) {
      localStorage.removeItem(USER_CACHE_KEY);
      setUser(null);
      setLoading(false);
      return;
    }
    api
      .get<ApiResponse<UserProfile>>('/auth/me')
      .then((res) => {
        setUser(res.data.data);
        localStorage.setItem(USER_CACHE_KEY, JSON.stringify(res.data.data));
      })
      .catch((err: unknown) => {
        const status = (err as { response?: { status?: number } })?.response?.status;
        if (status === 401 || status === 403) {
          tokenStorage.clear();
          localStorage.removeItem(USER_CACHE_KEY);
          setUser(null);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (identifier: string, password: string): Promise<UserProfile> => {
    const res = await api.post<ApiResponse<AuthResponse>>('/auth/login', {
      identifier,
      password,
    });
    const { accessToken, refreshToken, user: loggedInUser } = res.data.data;
    tokenStorage.setTokens(accessToken, refreshToken);
    localStorage.setItem(USER_CACHE_KEY, JSON.stringify(loggedInUser));
    setUser(loggedInUser);
    return loggedInUser;
  };

  const logout = async () => {
    const refreshToken = tokenStorage.getRefresh();
    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refreshToken });
      }
    } finally {
      tokenStorage.clear();
      localStorage.removeItem(USER_CACHE_KEY);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
