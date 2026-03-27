/**
 * App header: logo, and when logged in, user info + logout.
 */

import { useState } from 'react';
import { useAuth } from '@/features/auth';
import { useMode } from '@/features/modes';
import { Container } from '@/core/layout';

export function AppHeader() {
  const { session, logout } = useAuth();
  const { setMode } = useMode();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setIsLoggingOut(true);
    await logout();
  }

  return (
    <div
      style={{
        padding: 'var(--space-4)',
        borderBottom: '1px solid var(--color-border)',
        backgroundColor: 'var(--color-bg-elevated)',
      }}
    >
      <Container>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 'var(--space-4)',
          }}
        >
          <span style={{ fontWeight: 600 }}>Circuit Leagues</span>
          {session && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                fontSize: 'var(--text-sm)',
              }}
            >
              <button
                type="button"
                onClick={() => setMode('account')}
                className="touch-target"
                style={{
                  padding: 'var(--space-2) var(--space-3)',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-text-muted)',
                  backgroundColor: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                {session.identifier}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="touch-target"
                style={{
                  padding: 'var(--space-2) var(--space-3)',
                  fontSize: 'var(--text-sm)',
                  color: 'var(--color-text-muted)',
                  backgroundColor: 'transparent',
                  border: '1px solid var(--color-border)',
                  borderRadius: '4px',
                  cursor: isLoggingOut ? 'wait' : 'pointer',
                }}
              >
                {isLoggingOut ? 'Logging out…' : 'Log out'}
              </button>
            </div>
          )}
        </div>
      </Container>
    </div>
  );
}
