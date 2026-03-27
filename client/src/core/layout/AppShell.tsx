/**
 * App shell: top-level layout wrapper.
 * Handles safe areas and provides consistent structure across form factors.
 *
 * Structure:
 * - Header (optional)
 * - Main content (scrollable)
 * - Footer / nav (optional, typical on mobile)
 */

import type { ReactNode } from 'react';

interface AppShellProps {
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** Additional class for layout overrides */
  className?: string;
}

export function AppShell({ header, footer, children, className = '' }: AppShellProps) {
  return (
    <div
      className={`app-shell safe-area-padding ${className}`}
      style={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100dvh',
      }}
    >
      {header && (
        <header className="app-shell__header" style={{ flexShrink: 0 }}>
          {header}
        </header>
      )}
      <main
        className="app-shell__main"
        style={{
          flex: 1,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {children}
      </main>
      {footer && (
        <footer className="app-shell__footer" style={{ flexShrink: 0 }}>
          {footer}
        </footer>
      )}
    </div>
  );
}
