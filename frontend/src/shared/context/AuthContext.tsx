import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { authApi } from '../lib/api';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  isRole: (...roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem('assetflow_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      authApi.me()
        .then(setUser)
        .catch(() => {
          localStorage.removeItem('assetflow_token');
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email: string, password: string) => {
    const { user, token: t } = await authApi.login(email, password);
    localStorage.setItem('assetflow_token', t);
    setToken(t);
    setUser(user);
  };

  const signup = async (name: string, email: string, password: string) => {
    const { user, token: t } = await authApi.signup(name, email, password);
    localStorage.setItem('assetflow_token', t);
    setToken(t);
    setUser(user);
  };

  const logout = () => {
    localStorage.removeItem('assetflow_token');
    setToken(null);
    setUser(null);
  };

  const isRole = (...roles: string[]) => (user ? roles.includes(user.role) : false);

  return (
    <AuthContext.Provider value={{ user, token, loading, login, signup, logout, isRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
