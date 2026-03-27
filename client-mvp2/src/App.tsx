import { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';
import { LoginFlow } from '@/features/auth/LoginFlow';
import { ProfileIndicator } from '@/features/auth/ProfileIndicator';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { ScheduleView } from '@/features/schedule/ScheduleView';
import { TinderView } from '@/features/schedule/TinderView';
import { api } from '@/core/api';

type Tab = 'schedule' | 'tinder' | 'profile';

interface OnboardingStatus {
  completed: boolean;
  profile_seen: boolean;
}

function AppContent() {
  const { session, isSessionValidating } = useAuth();
  const [status, setStatus] = useState<OnboardingStatus | null>(null);
  const [tab, setTab] = useState<Tab>('tinder');

  useEffect(() => {
    if (!session?.teamId) {
      setStatus(null);
      return;
    }
    let cancelled = false;
    let retryCount = 0;
    const maxRetries = 3;

    function fetchStatus() {
      api
        .get<OnboardingStatus>('/onboarding/status')
        .then((res) => {
          if (cancelled) return;
          if (res.error) {
            if (retryCount < maxRetries) {
              retryCount += 1;
              setTimeout(fetchStatus, 1500);
            } else {
              setStatus({ completed: false, profile_seen: false });
            }
            return;
          }
          setStatus({
            completed: res.data?.completed ?? false,
            profile_seen: res.data?.profile_seen ?? false,
          });
        })
        .catch(() => {
          if (cancelled) return;
          if (retryCount < maxRetries) {
            retryCount += 1;
            setTimeout(fetchStatus, 1500);
          } else {
            setStatus({ completed: false, profile_seen: false });
          }
        });
    }
    fetchStatus();
    return () => { cancelled = true; };
  }, [session?.teamId]);

  if (isSessionValidating) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
        Loading…
      </div>
    );
  }

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)' }}>
        <LoginFlow />
      </div>
    );
  }

  if (status?.profile_seen === false) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)', overflowY: 'auto' }}>
        <ProfilePage
          isFirstVisit
          onContinue={() => setStatus((s) => (s ? { ...s, profile_seen: true, completed: true } : s))}
        />
      </div>
    );
  }

  if (status === null) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)' }}>
        Loading…
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 'var(--space-16)' }}>
      <header
        style={{
          padding: 'var(--space-4) var(--space-6)',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <h1 style={{ fontSize: 'var(--text-lg)', fontWeight: 700 }}>CircuitLeagues</h1>
        <nav style={{ display: 'flex', gap: 'var(--space-4)', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setTab('tinder')}
            style={{
              background: 'none',
              border: 'none',
              color: tab === 'tinder' ? 'var(--color-accent)' : 'var(--color-text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
            }}
          >
            Next match
          </button>
          <button
            type="button"
            onClick={() => setTab('schedule')}
            style={{
              background: 'none',
              border: 'none',
              color: tab === 'schedule' ? 'var(--color-accent)' : 'var(--color-text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
            }}
          >
            Schedule
          </button>
          <ProfileIndicator onProfileClick={() => setTab('profile')} />
        </nav>
      </header>

      <main>
        {tab === 'tinder' && <TinderView />}
        {tab === 'schedule' && <ScheduleView />}
        {tab === 'profile' && <ProfilePage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
