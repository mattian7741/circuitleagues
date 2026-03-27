/**
 * Auth context for MVP. Uses same backend; localStorage only (no IndexedDB).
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

const SESSION_KEY = 'circuit-leagues-session';
const TOKEN_KEY = 'circuit-leagues-token';

export interface Session {
  identifier: string;
  userId?: string | null;
  playerId?: string | null;
  teamId?: string | null;
}

interface AuthContextValue {
  session: Session | null;
  pendingIdentifier: string | null;
  requestCodeError: string | null;
  isLoading: boolean;
  requestCode: (identifier: string) => Promise<{ success: boolean; error?: string }>;
  verifyAndLogin: (code: string) => Promise<boolean>;
  logout: () => Promise<void>;
  clearPending: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function loadSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Session;
    return parsed.identifier ? parsed : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [pendingIdentifier, setPendingIdentifier] = useState<string | null>(null);
  const [requestCodeError, setRequestCodeError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setSession(loadSession());
  }, []);

  const requestCode = useCallback(async (identifier: string) => {
    const trimmed = identifier.trim();
    if (!trimmed) return { success: false, error: 'Enter phone or email' };
    setRequestCodeError(null);
    setPendingIdentifier(trimmed);
    api
      .post<{ success: boolean }>('/auth/request-code', { identifier: trimmed })
      .then((res) => {
        if (res.error) setRequestCodeError(res.error.message ?? 'Couldn\'t send code');
      })
      .catch(() => setRequestCodeError('Request failed'));
    return { success: true };
  }, []);

  const verifyAndLogin = useCallback(
    async (code: string) => {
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
        const d = res.data;
        const s: Session = {
          identifier: d.identifier,
          userId: d.userId ?? null,
          playerId: d.playerId ?? null,
          teamId: d.teamId ?? null,
        };
        setSession(s);
        setPendingIdentifier(null);
        localStorage.setItem(SESSION_KEY, JSON.stringify(s));
        localStorage.setItem(TOKEN_KEY, d.sessionId);
        return true;
      } catch {
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [pendingIdentifier]
  );

  const logout = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      try {
        await api.post('/auth/logout', {}, { headers: { Authorization: `Bearer ${token}` } });
      } catch {
        /* ignore */
      }
    }
    setSession(null);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }, []);

  const clearPending = useCallback(() => {
    setPendingIdentifier(null);
    setRequestCodeError(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        session,
        pendingIdentifier,
        requestCodeError,
        isLoading,
        requestCode,
        verifyAndLogin,
        logout,
        clearPending,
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
