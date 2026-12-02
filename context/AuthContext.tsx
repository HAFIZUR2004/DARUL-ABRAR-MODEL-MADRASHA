'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

/* =====================================================
   TYPES
===================================================== */
export type UserRole =
  | 'pending'
  | 'admin'
  | 'student'
  | 'teacher';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  userId: string;
  isApproved?: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  id: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (id: string, password: string) => Promise<User>;
  register: (data: RegisterData) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

/* =====================================================
   CONTEXT
===================================================== */
const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  /* ---------- Refresh / Session check ---------- */
  const refresh = async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });

      if (!res.ok) {
        setUser(null);
        return;
      }

      const data = await res.json();

      if (data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  /* ---------- Login ---------- */
  const login = async (id: string, password: string): Promise<User> => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, password }),
    });

    const data = await res.json();

    if (!res.ok || !data.success) {
      throw new Error(data.message || 'Login failed');
    }

    setUser(data.user);
    return data.user;
  };

  /* ---------- Register ---------- */
  const register = async (data: RegisterData): Promise<User> => {
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    const resData = await res.json();

    if (!res.ok || !resData.success) {
      throw new Error(resData.message || 'Registration failed');
    }

    return resData.user;
  };

  /* ---------- Logout ---------- */
  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.error('Logout error:', e);
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, refresh }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}