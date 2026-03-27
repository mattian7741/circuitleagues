/**
 * Snap flow: camera or file picker → OCR → confirm.
 * Fallback to manual entry when OCR fails or user prefers.
 */

import { useState, useRef } from 'react';
import { extractScoreFromImage, type ParsedScore } from '@/utils/ocr';
import { ConfirmView } from './ConfirmView';

interface SnapViewProps {
  onMatchRecorded?: () => void;
}

export function SnapView({ onMatchRecorded }: SnapViewProps) {
  const [step, setStep] = useState<'capture' | 'confirm' | 'manual'>('capture');
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [parsed, setParsed] = useState<ParsedScore | null>(null);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handleFile(f: File) {
    setCapturedFile(f);
    setOcrLoading(true);
    setOcrError(null);
    try {
      const result = await extractScoreFromImage(f);
      if (result) {
        setParsed(result);
        setStep('confirm');
      } else {
        setOcrError("Couldn't read the score. Try manual entry or a clearer photo.");
        setStep('manual');
      }
    } catch {
      setOcrError('OCR failed. Use manual entry.');
      setStep('manual');
    } finally {
      setOcrLoading(false);
    }
  }

  if (step === 'confirm' && parsed) {
    return (
      <ConfirmView
        initial={parsed}
        imageUrl={capturedFile ? URL.createObjectURL(capturedFile) : null}
        onBack={() => {
          setStep('capture');
          setParsed(null);
        }}
        onSuccess={onMatchRecorded}
      />
    );
  }

  if (step === 'manual') {
    return (
      <ConfirmView
        initial={null}
        imageUrl={capturedFile ? URL.createObjectURL(capturedFile) : null}
        onBack={() => {
          setStep('capture');
          setCapturedFile(null);
        }}
        onSuccess={onMatchRecorded}
      />
    );
  }

  return (
    <div style={{ padding: 'var(--space-6)', textAlign: 'center' }}>
      <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
        Snap your score
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-8)' }}>
        Take a photo of the score sheet. We&apos;ll extract the result.
      </p>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{ display: 'none' }}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = '';
        }}
      />

      <button
        type="button"
        onClick={() => fileInputRef.current?.click()}
        disabled={ocrLoading}
        style={{
          width: '100%',
          maxWidth: '20rem',
          padding: 'var(--space-8)',
          borderRadius: '16px',
          border: '2px dashed var(--color-border)',
          background: 'var(--color-bg-elevated)',
          cursor: ocrLoading ? 'wait' : 'pointer',
          fontSize: 'var(--text-lg)',
          fontWeight: 600,
          color: ocrLoading ? 'var(--color-text-muted)' : 'var(--color-text)',
        }}
      >
        {ocrLoading ? 'Reading…' : '📷 Tap to capture'}
      </button>

      {ocrError && (
        <p style={{ marginTop: 'var(--space-4)', color: 'var(--color-error)', fontSize: 'var(--text-sm)' }}>
          {ocrError}
        </p>
      )}

      <button
        type="button"
        onClick={() => setStep('manual')}
        style={{
          marginTop: 'var(--space-6)',
          background: 'none',
          border: 'none',
          color: 'var(--color-text-muted)',
          fontSize: 'var(--text-sm)',
          cursor: 'pointer',
          textDecoration: 'underline',
        }}
      >
        Enter manually instead
      </button>
    </div>
  );
}
