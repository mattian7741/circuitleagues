/**
 * Auth context for MVP2. Same backend as MVP.
 */

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { api, setSessionInvalidator } from '@/core/api';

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
  isSessionValidating: boolean;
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
  const [isSessionValidating, setIsSessionValidating] = useState(true);

  const logout = useCallback(async () => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
      try {
        await api.post('/auth/logout', {});
      } catch {
        /* ignore */
      }
    }
    setSession(null);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(TOKEN_KEY);
  }, []);

  useEffect(() => {
    setSessionInvalidator(logout);
    const localSession = loadSession();
    const token = localStorage.getItem(TOKEN_KEY);
    // Need both session and token to consider ourselves logged in
    if (!localSession || !token) {
      setSession(null);
      setIsSessionValidating(false);
      return;
    }
    setSession(localSession);
    // Validate token with server and refresh session data (userId, playerId, teamId)
    api
      .get<{ identifier: string; userId?: string | null; playerId?: string | null; teamId?: string | null }>(
        '/auth/session'
      )
      .then((res) => {
        if (res.error) {
          logout();
          return;
        }
        if (res.data) {
          const s: Session = {
            identifier: res.data.identifier,
            userId: res.data.userId ?? null,
            playerId: res.data.playerId ?? null,
            teamId: res.data.teamId ?? null,
          };
          setSession(s);
          localStorage.setItem(SESSION_KEY, JSON.stringify(s));
        }
      })
      .catch(() => logout())
      .finally(() => setIsSessionValidating(false));
  }, [logout]);

  const requestCode = useCallback(async (identifier: string) => {
    const trimmed = identifier.trim();
    if (!trimmed) return { success: false, error: 'Enter phone or email' };
    setRequestCodeError(null);
    setPendingIdentifier(trimmed);
    api
      .post<{ success: boolean }>('/auth/request-code', { identifier: trimmed })
      .then((res) => {
        if (res.error) setRequestCodeError(res.error.message ?? "Couldn't send code");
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
        isSessionValidating,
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
