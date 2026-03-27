import { useState } from 'react';
import { AuthProvider, useAuth } from '@/features/auth/AuthContext';
import { LogoutButton } from '@/features/auth/LogoutButton';
import { LoginFlow } from '@/features/auth/LoginFlow';
import { SnapView } from '@/features/snap/SnapView';
import { ProfileView } from '@/features/profile/ProfileView';

type Tab = 'snap' | 'profile';

function AppContent() {
  const { session } = useAuth();
  const [tab, setTab] = useState<Tab>('snap');

  if (!session) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 'var(--space-6)' }}>
        <LoginFlow />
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
            onClick={() => setTab('snap')}
            style={{
              background: 'none',
              border: 'none',
              color: tab === 'snap' ? 'var(--color-accent)' : 'var(--color-text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
            }}
          >
            Snap
          </button>
          <button
            type="button"
            onClick={() => setTab('profile')}
            style={{
              background: 'none',
              border: 'none',
              color: tab === 'profile' ? 'var(--color-accent)' : 'var(--color-text-muted)',
              fontWeight: 600,
              cursor: 'pointer',
              fontSize: 'var(--text-sm)',
            }}
          >
            Your Read
          </button>
          <LogoutButton />
        </nav>
      </header>

      <main>
        {tab === 'snap' && <SnapView onMatchRecorded={() => setTab('profile')} />}
        {tab === 'profile' && <ProfileView />}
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
