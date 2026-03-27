/**
 * Active Session mode: live capture of scores and details during engagement.
 * Plugin host/wrapper for sport-specific plugins.
 */

export function ActiveSessionView() {
  return (
    <div style={{ paddingBlock: 'var(--space-6)' }}>
      <h2
        style={{
          fontSize: 'var(--text-xl)',
          fontWeight: 600,
          marginBottom: 'var(--space-4)',
        }}
      >
        Active Session
      </h2>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: '50ch' }}>
        Capture scores and details in real time. Sport-specific plugins will be loaded here.
      </p>
    </div>
  );
}
