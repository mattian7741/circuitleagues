/**
 * Step 2: Six separate digit inputs for OTP entry.
 * Auto-advances to next input; submits when all 6 digits entered.
 */

import { useState, useRef, useEffect, useCallback } from 'react';

const DIGIT_COUNT = 6;

interface OTPStepProps {
  identifier: string;
  onVerify: (code: string) => Promise<boolean>;
  onBack: () => void;
  isLoading?: boolean;
}

const inputStyle: React.CSSProperties = {
  width: '2.5rem',
  height: '2.75rem',
  fontSize: '1.25rem',
  fontWeight: 600,
  textAlign: 'center',
  color: 'var(--color-text)',
  backgroundColor: 'var(--color-bg-elevated)',
  border: '2px solid var(--color-border)',
  borderRadius: '6px',
  outline: 'none',
};

export function OTPStep({ identifier, onVerify, onBack, isLoading }: OTPStepProps) {
  const [digits, setDigits] = useState<string[]>(Array(DIGIT_COUNT).fill(''));
  const [error, setError] = useState<string | null>(null);
  const verifyingRef = useRef(false);
  const refs = useRef<(HTMLInputElement | null)[]>([]);

  const code = digits.join('');

  useEffect(() => {
    refs.current[0]?.focus();
  }, []);

  useEffect(() => {
    if (code.length !== DIGIT_COUNT || verifyingRef.current) {
      if (code.length > 0 && code.length < DIGIT_COUNT) {
        setError(null);
      }
      return;
    }
    verifyingRef.current = true;
    onVerify(code).then((valid) => {
      verifyingRef.current = false;
      if (!valid) {
        setError('Invalid code. Please try again.');
        setDigits(Array(DIGIT_COUNT).fill(''));
        refs.current[0]?.focus();
      }
    });
  }, [code, onVerify]);

  const handleChange = useCallback(
    (index: number, value: string) => {
      const char = value.slice(-1);
      if (char && !/^\d$/.test(char)) return;

      const next = [...digits];
      next[index] = char;
      setDigits(next);

      if (char && index < DIGIT_COUNT - 1) {
        refs.current[index + 1]?.focus();
      }
    },
    [digits]
  );

  const handleKeyDown = useCallback(
    (index: number, e: React.KeyboardEvent) => {
      if (e.key === 'Backspace' && !digits[index] && index > 0) {
        const next = [...digits];
        next[index - 1] = '';
        setDigits(next);
        refs.current[index - 1]?.focus();
      }
    },
    [digits]
  );

  const handlePaste = useCallback(
    (e: React.ClipboardEvent) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, DIGIT_COUNT);
      if (!pasted) return;
      const next = [...digits];
      for (let i = 0; i < pasted.length; i++) {
        next[i] = pasted[i];
      }
      setDigits(next);
      const focusIndex = Math.min(pasted.length, DIGIT_COUNT - 1);
      refs.current[focusIndex]?.focus();
    },
    [digits]
  );

  return (
    <div>
      <h2
        style={{
          fontSize: 'var(--text-xl)',
          fontWeight: 600,
          marginBottom: 'var(--space-4)',
        }}
      >
        Enter code
      </h2>
      <p
        style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--color-text-muted)',
          marginBottom: 'var(--space-4)',
        }}
      >
        We sent a 6-digit code to <strong style={{ color: 'var(--color-text)' }}>{identifier}</strong>
      </p>

      <div
        style={{
          display: 'flex',
          gap: 'var(--space-2)',
          justifyContent: 'center',
          marginBottom: 'var(--space-4)',
        }}
        onPaste={handlePaste}
      >
        {Array.from({ length: DIGIT_COUNT }, (_, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            aria-label={`Digit ${i + 1}`}
            className="touch-target"
            value={digits[i]}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            disabled={isLoading}
            style={inputStyle}
          />
        ))}
      </div>

      {error && (
        <p
          style={{
            marginBottom: 'var(--space-3)',
            fontSize: 'var(--text-sm)',
            color: '#ef4444',
          }}
        >
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onBack}
        style={{
          padding: 'var(--space-2) 0',
          fontSize: 'var(--text-sm)',
          color: 'var(--color-text-muted)',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          textDecoration: 'underline',
        }}
      >
        ← Use a different number or email
      </button>
    </div>
  );
}
