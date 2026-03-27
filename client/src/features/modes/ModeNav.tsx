/**
 * Navigation for switching between Marketplace, Active Session, and Data Submission.
 * Touch-friendly, works across form factors.
 */

import { useMode } from './ModeContext';
import { APP_MODES, type AppMode } from './types';

const navStyle: React.CSSProperties = {
  display: 'flex',
  gap: 'var(--space-1)',
  padding: 'var(--space-2)',
  backgroundColor: 'var(--color-bg-elevated)',
  borderBottom: '1px solid var(--color-border)',
  overflowX: 'auto',
};

const buttonStyle = (active: boolean): React.CSSProperties => ({
  flexShrink: 0,
  padding: 'var(--space-2) var(--space-4)',
  fontSize: 'var(--text-sm)',
  fontWeight: active ? 600 : 400,
  color: active ? 'var(--color-text)' : 'var(--color-text-muted)',
  backgroundColor: active ? 'var(--color-border)' : 'transparent',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
  whiteSpace: 'nowrap',
});

export function ModeNav() {
  const { mode, setMode } = useMode();

  return (
    <nav
      role="tablist"
      aria-label="Operating mode"
      style={navStyle}
    >
      {APP_MODES.map(({ id, label }) => (
        <button
          key={id}
          role="tab"
          aria-selected={mode === id}
          aria-controls={`panel-${id}`}
          id={`tab-${id}`}
          type="button"
          onClick={() => setMode(id as AppMode)}
          className="touch-target"
          style={buttonStyle(mode === id)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}
