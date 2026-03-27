/**
 * Step 1: Single textbox for phone number or email.
 * Submit triggers code request and advances to OTP step.
 */

import { useState, useRef, useEffect } from 'react';

interface IdentifierStepProps {
  onSubmit: (identifier: string) => Promise<{ success: boolean; error?: string }>;
  isLoading?: boolean;
}

export function IdentifierStep({ onSubmit, isLoading }: IdentifierStepProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const result = await onSubmit(value);
    if (result.success) {
      setValue('');
    } else {
      setError(result.error ?? 'Something went wrong');
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2
        style={{
          fontSize: 'var(--text-xl)',
          fontWeight: 600,
          marginBottom: 'var(--space-6)',
        }}
      >
        Sign in
      </h2>
      <label
        htmlFor="auth-identifier"
        style={{
          display: 'block',
          fontSize: 'var(--text-sm)',
          color: 'var(--color-text-muted)',
          marginBottom: 'var(--space-2)',
        }}
      >
        Phone number or email
      </label>
      <input
        ref={inputRef}
        id="auth-identifier"
        type="text"
        inputMode="email"
        autoComplete="email"
        placeholder="e.g. you@example.com or +1 555 123 4567"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        disabled={isLoading}
        className="touch-target"
        style={{
          width: '100%',
          maxWidth: '20rem',
          padding: 'var(--space-3) var(--space-4)',
          fontSize: 'var(--text-base)',
          color: 'var(--color-text)',
          backgroundColor: 'var(--color-bg-elevated)',
          border: '1px solid var(--color-border)',
          borderRadius: '6px',
          outline: 'none',
        }}
      />
      {error && (
        <p
          style={{
            marginTop: 'var(--space-2)',
            fontSize: 'var(--text-sm)',
            color: '#ef4444',
          }}
        >
          {error}
        </p>
      )}
      <p
        style={{
          marginTop: 'var(--space-3)',
          fontSize: 'var(--text-sm)',
          color: 'var(--color-text-muted)',
        }}
      >
        {isLoading ? 'Sending code…' : 'Press Enter to receive a 6-digit code.'}
      </p>
    </form>
  );
}
