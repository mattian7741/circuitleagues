/**
 * Auth context: session state and login/logout actions.
 * Uses API for request-code and verify-code; session stored client-side.
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { api } from '@/core/api';
import { getSession as getDatastoreSession, putSession as putDatastoreSession, clearSession as clearDatastoreSession } from '@/core/datastore';

const SESSION_KEY = 'circuit-leagues-session';
const TOKEN_KEY = 'circuit-leagues-token';

export interface Session {
  identifier: string;
  userId?: string | null;
  playerId?: string | null;
  teamId?: string | null;
}

interface AuthState {
  session: Session | null;
  pendingIdentifier: string | null;
  isLoading: boolean;
}

interface AuthContextValue extends AuthState {
  requestCode: (identifier: string) => Promise<{ success: boolean; error?: string }>;
  verifyAndLogin: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearPending: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadFromLocalStorage(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed.identifier ? parsed : null;
  } catch {
    return null;
  }
}

async function loadSession(): Promise<Session | null> {
  try {
    const stored = await getDatastoreSession();
    if (stored?.identifier) {
      const session: Session = {
        identifier: stored.identifier,
        userId: stored.userId ?? null,
        playerId: stored.playerId ?? null,
        teamId: stored.teamId ?? null,
      };
      const token = stored.token ?? localStorage.getItem(TOKEN_KEY);
      if (token) localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    }
  } catch {
    /* fall back to localStorage */
  }
  return loadFromLocalStorage();
}

async function saveSession(session: Session | null, token: string | null) {
  if (session && token) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    localStorage.setItem(TOKEN_KEY, token);
    try {
      await putDatastoreSession({
        identifier: session.identifier,
        userId: session.userId ?? null,
        playerId: session.playerId ?? null,
        teamId: session.teamId ?? null,
        token,
        updatedAt: new Date().toISOString(),
      });
    } catch {
      /* localStorage already updated */
    }
  } else {
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TOKEN_KEY);
    try {
      await clearDatastoreSession();
    } catch {
      /* ignore */
    }
  }
}

function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [pendingIdentifier, setPendingIdentifier] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSession().then(setSession);
  }, []);

  const requestCode = useCallback(async (identifier: string) => {
    const trimmed = identifier.trim();
    if (!trimmed) {
      return { success: false, error: 'Please enter a phone number or email' };
    }
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
    const isPhone = /^[\d\s\-+().]{10,}$/.test(trimmed.replace(/\s/g, ''));
    if (!isEmail && !isPhone) {
      return { success: false, error: 'Please enter a valid phone number or email' };
    }

    setIsLoading(true);
    try {
      const res = await api.post<{ success: boolean }>('/auth/request-code', { identifier: trimmed });
      if (res.error) {
        return { success: false, error: res.error.message };
      }
      setPendingIdentifier(trimmed);
      return { success: true };
    } catch {
      return { success: false, error: 'Request failed. Please try again.' };
    } finally {
      setIsLoading(false);
    }
  }, []);

  const verifyAndLogin = useCallback(async (code: string) => {
    if (!pendingIdentifier) return false;
    setIsLoading(true);
    try {
      const res = await api.post<{
        sessionId: string;
        identifier: string;
        userId?: string | null;
        playerId?: string | null;
        teamId?: string | null;
      }>('/auth/verify-code', { identifier: pendingIdentifier, code });
      if (res.error || !res.data) return false;
      const newSession: Session = {
        identifier: res.data.identifier,
        userId: res.data.userId ?? null,
        playerId: res.data.playerId ?? null,
        teamId: res.data.teamId ?? null,
      };
      setSession(newSession);
      await saveSession(newSession, res.data.sessionId);
      setPendingIdentifier(null);
      return true;
    } catch {
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [pendingIdentifier]);

  const logout = useCallback(async () => {
    const token = getToken();
    if (token) {
      try {
        await api.post(
          '/auth/logout',
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } catch {
        // Ignore - clear client state anyway
      }
    }
    setSession(null);
    await saveSession(null, null);
    setPendingIdentifier(null);
  }, []);

  const clearPending = useCallback(() => {
    setPendingIdentifier(null);
  }, []);

  const value: AuthContextValue = {
    session,
    pendingIdentifier,
    isLoading,
    requestCode,
    verifyAndLogin,
    logout,
    clearPending,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return ctx;
}
