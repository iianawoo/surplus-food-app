import * as SecureStore from 'expo-secure-store';
import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { api, setAuthToken } from '@/api/client';

export type Role = 'BUYER' | 'SELLER' | 'ADMIN';

export type AuthUser = {
  token: string;
  userId: number;
  name: string;
  role: Role;
};

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string, role: Role) => Promise<void>;
  logout: () => Promise<void>;
};

const STORAGE_KEY = 'auth';
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    SecureStore.getItemAsync(STORAGE_KEY)
      .then((saved) => {
        if (saved) {
          const u: AuthUser = JSON.parse(saved);
          setAuthToken(u.token);
          setUser(u);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  async function save(u: AuthUser) {
    setAuthToken(u.token);
    setUser(u);
    await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(u));
  }

  async function login(email: string, password: string) {
    const res = await api.post<AuthUser>('/api/auth/login', { email, password });
    await save(res.data);
  }

  async function register(name: string, email: string, password: string, role: Role) {
    const res = await api.post<AuthUser>('/api/auth/register', { name, email, password, role });
    await save(res.data);
  }

  async function logout() {
    setAuthToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync(STORAGE_KEY);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
