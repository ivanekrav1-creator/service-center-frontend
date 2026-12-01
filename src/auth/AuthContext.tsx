import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { basicHeader, onUnauthorized, setAuthHeader } from '../api/client';
import { getCurrentUser } from '../api/users';
import type { User } from '../api/types';

const STORAGE_KEY = 'sc_auth';

interface AuthState {
  user: User | null;
  /** false, пока восстанавливается сессия из sessionStorage */
  ready: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  const logout = useCallback(() => {
    setAuthHeader(null);
    sessionStorage.removeItem(STORAGE_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    onUnauthorized(logout);
    return () => onUnauthorized(null);
  }, [logout]);

  // восстановление сессии после перезагрузки страницы
  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (!saved) {
      setReady(true);
      return;
    }
    setAuthHeader(saved);
    getCurrentUser()
      .then(setUser)
      .catch(logout)
      .finally(() => setReady(true));
  }, [logout]);

  const login = useCallback(async (username: string, password: string) => {
    const header = basicHeader(username, password);
    setAuthHeader(header);
    try {
      const me = await getCurrentUser();
      sessionStorage.setItem(STORAGE_KEY, header);
      setUser(me);
    } catch (e) {
      setAuthHeader(null);
      throw e;
    }
  }, []);

  const value = useMemo(() => ({ user, ready, login, logout }), [user, ready, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth должен использоваться внутри AuthProvider');
  return ctx;
}
