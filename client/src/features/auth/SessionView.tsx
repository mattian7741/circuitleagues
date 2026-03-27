/**
 * Logged-in view: single interaction - log out.
 */

import { useState } from 'react';
import { useAuth } from './auth-context';

export function SessionView() {
  const { session, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!session) return null;

  async function handleLogout() {
    setIsLoggingOut(true);
    await logout();
  }

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        gap: 'var(--space-6)',
      }}
    >
      <p style={{ fontSize: 'var(--text-base)', color: 'var(--color-text-muted)' }}>
        Signed in as <strong style={{ color: 'var(--color-text)' }}>{session.identifier}</strong>
      </p>
      <button
        type="button"
        onClick={handleLogout}
        disabled={isLoggingOut}
        className="touch-target"
        style={{
          padding: 'var(--space-3) var(--space-6)',
          fontSize: 'var(--text-base)',
          fontWeight: 500,
          color: 'var(--color-bg)',
          backgroundColor: 'var(--color-text)',
          border: 'none',
          borderRadius: '6px',
          cursor: isLoggingOut ? 'wait' : 'pointer',
        }}
      >
        {isLoggingOut ? 'Logging out…' : 'Log out'}
      </button>
    </div>
  );
}
