import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { FormFactorProvider } from '@/core/form-factor';
import { AuthProvider } from '@/features/auth';
import { AppShell, Container } from '@/core/layout';
import { AppHeader } from '@/components/AppHeader';
import { LoginFlow, useAuth } from '@/features/auth';
import { ModeProvider, ModeNav, ModeContent } from '@/features/modes';
import { init as initDatastore } from '@/core/datastore';
import { syncPendingMatches, registerSyncOnOnline } from '@/core/sync/pending-matches';
import '@/styles/tokens.css';
import '@/styles/base.css';

function App() {
  const [datastoreReady, setDatastoreReady] = useState(false);

  useEffect(() => {
    initDatastore()
      .then(() => {
        setDatastoreReady(true);
        syncPendingMatches();
        registerSyncOnOnline();
      })
      .catch(() => setDatastoreReady(true));
  }, []);

  if (!datastoreReady) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        Loading…
      </div>
    );
  }

  return (
    <FormFactorProvider>
      <AuthProvider>
        <ModeProvider>
          <AppContent />
        </ModeProvider>
      </AuthProvider>
    </FormFactorProvider>
  );
}

function AppContent() {
  const { session } = useAuth();

  if (!session) {
    return (
      <AppShell header={<AppHeader />}>
        <Container>
          <div style={{ paddingBlock: 'var(--space-8)', maxWidth: '24rem' }}>
            <LoginFlow />
          </div>
        </Container>
      </AppShell>
    );
  }

  return (
    <AppShell header={<AppHeader />}>
      <ModeNav />
      <Container>
        <ModeContent />
      </Container>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
