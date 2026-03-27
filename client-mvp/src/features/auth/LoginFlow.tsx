import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';

export function LoginFlow() {
  const { requestCode, verifyAndLogin, clearPending, pendingIdentifier, requestCodeError, isLoading } = useAuth();

  if (pendingIdentifier) {
    return (
      <OTPStep
        identifier={pendingIdentifier}
        onVerify={verifyAndLogin}
        onBack={clearPending}
        isLoading={isLoading}
        requestCodeError={requestCodeError}
      />
    );
  }

  return <IdentifierStep onSubmit={requestCode} />;
}

function IdentifierStep({
  onSubmit,
}: {
  onSubmit: (id: string) => Promise<{ success: boolean; error?: string }>;
}) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    onSubmit(value).then((r) => {
      if (!r.success) setError(r.error ?? 'Failed');
    });
  }

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '20rem' }}>
      <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
        Sign in
      </h2>
      <input
        type="text"
        inputMode="email"
        placeholder="Phone or email"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        style={{
          width: '100%',
          padding: 'var(--space-3) var(--space-4)',
          fontSize: 'var(--text-base)',
          border: '1px solid var(--color-border)',
          borderRadius: '8px',
          marginBottom: 'var(--space-2)',
        }}
      />
      {error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>{error}</p>}
      <button
        type="submit"
        style={{
          width: '100%',
          padding: 'var(--space-3)',
          background: 'var(--color-accent)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontWeight: 600,
          cursor: 'pointer',
        }}
      >
        Get code
      </button>
    </form>
  );
}

function OTPStep({
  identifier,
  onVerify,
  onBack,
  isLoading,
  requestCodeError,
}: {
  identifier: string;
  onVerify: (code: string) => Promise<boolean>;
  onBack: () => void;
  isLoading: boolean;
  requestCodeError: string | null;
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (code.length === 6) {
      setError(null);
      onVerify(code).then((ok) => {
        if (!ok) {
          setError('Invalid code');
          setCode('');
        }
      });
    }
  }, [code, onVerify]);

  return (
    <div style={{ maxWidth: '20rem' }}>
      <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
        Enter code
      </h2>
      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-4)' }}>
        {requestCodeError ? 'Code may not have been sent.' : `Sent to ${identifier}`}
      </p>
      {requestCodeError && (
        <p style={{ color: 'var(--color-error)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>
          {requestCodeError}. Tap Back to try again.
        </p>
      )}
      <input
        type="text"
        inputMode="numeric"
        maxLength={6}
        placeholder="000000"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
        disabled={isLoading}
        style={{
          width: '100%',
          padding: 'var(--space-3) var(--space-4)',
          fontSize: '1.5rem',
          letterSpacing: '0.5em',
          textAlign: 'center',
          border: '1px solid var(--color-border)',
          borderRadius: '8px',
          marginBottom: 'var(--space-2)',
        }}
      />
      {error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>{error}</p>}
      <button type="button" onClick={onBack} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: 'var(--text-sm)' }}>
        ← Back
      </button>
    </div>
  );
}
