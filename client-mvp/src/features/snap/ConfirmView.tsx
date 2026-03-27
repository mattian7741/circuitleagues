/**
 * Confirm and submit. Pre-filled from OCR or manual entry.
 */

import { useState, useEffect } from 'react';
import { api } from '@/core/api';
import { bitsetFromWins, encodeScore, type RatingType } from 'shared';
import type { ParsedScore } from '@/utils/ocr';

const TOKEN_KEY = 'circuit-leagues-token';
const EXTERNAL_OPPONENT_ID = 'cccccccc-0000-4000-8000-000000000000';

interface ConfirmViewProps {
  initial: ParsedScore | null;
  imageUrl: string | null;
  onBack: () => void;
  onSuccess?: () => void;
}

export function ConfirmView({ initial, imageUrl, onBack, onSuccess }: ConfirmViewProps) {
  const [ratingType, setRatingType] = useState<RatingType>('apa9b');
  const [raceMe, setRaceMe] = useState(initial?.raceA ?? 5);
  const [raceOpp, setRaceOpp] = useState(initial?.raceB ?? 5);
  const [gameWins, setGameWins] = useState<boolean[]>(initial?.wins ?? []);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (initial) {
      setRaceMe(initial.raceA);
      setRaceOpp(initial.raceB);
      setGameWins(initial.wins);
    }
  }, [initial]);

  const myScore = gameWins.filter(Boolean).length;
  const oppScore = gameWins.length - myScore;
  const raceReached = myScore === raceMe || oppScore === raceOpp;
  const canSubmit = gameWins.length > 0 && raceReached;

  async function handleSubmit() {
    if (!canSubmit) return;
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setError('Please sign in');
      return;
    }
    setSubmitting(true);
    setError(null);
    const bitset = bitsetFromWins(gameWins);
    const encoded = encodeScore(ratingType, raceMe, raceOpp, bitset);
    const matchDate = new Date().toISOString().slice(0, 10);
    try {
      const res = await api.post<{ matchId: string }>(
        '/matches/submit',
        { encodedScore: encoded, opponentTeamId: EXTERNAL_OPPONENT_ID, matchDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.error) {
        setError(res.error.message ?? 'Submit failed');
        return;
      }
      setSuccess(true);
      onSuccess?.();
    } catch {
      setError('Request failed');
    } finally {
      setSubmitting(false);
    }
  }

  const addGame = (won: boolean) => {
    if (!raceReached) {
      setGameWins((w) => [...w, won]);
      setError(null);
    }
  };
  const removeLast = () => setGameWins((w) => w.slice(0, -1));

  if (success) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center' }}>
        <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, color: 'var(--color-success)', marginBottom: 'var(--space-4)' }}>
          ✓ Match recorded
        </p>
        <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-6)' }}>
          Your profile and Read have been updated.
        </p>
        <button
          type="button"
          onClick={onSuccess}
          style={{
            padding: 'var(--space-3) var(--space-6)',
            background: 'var(--color-accent)',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 600,
            cursor: 'pointer',
          }}
        >
          View your Read
        </button>
      </div>
    );
  }

  return (
    <div style={{ padding: 'var(--space-6)', maxWidth: '24rem', margin: '0 auto' }}>
      <button
        type="button"
        onClick={onBack}
        style={{
          marginBottom: 'var(--space-4)',
          background: 'none',
          border: 'none',
          color: 'var(--color-text-muted)',
          cursor: 'pointer',
          fontSize: 'var(--text-sm)',
        }}
      >
        ← Back
      </button>

      {imageUrl && (
        <img
          src={imageUrl}
          alt="Score sheet"
          style={{
            width: '100%',
            maxHeight: '12rem',
            objectFit: 'contain',
            borderRadius: '8px',
            marginBottom: 'var(--space-4)',
            background: 'var(--color-bg-elevated)',
          }}
        />
      )}

      <label style={{ display: 'block', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>Format</label>
      <select
        value={ratingType}
        onChange={(e) => setRatingType(e.target.value as RatingType)}
        style={{
          width: '100%',
          padding: 'var(--space-2) var(--space-3)',
          marginBottom: 'var(--space-4)',
          borderRadius: '6px',
          border: '1px solid var(--color-border)',
        }}
      >
        <option value="apa9b">apa9b</option>
        <option value="apa8b">apa8b</option>
        <option value="fargorate">fargorate</option>
      </select>

      <div style={{ display: 'flex', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
        <div>
          <label style={{ display: 'block', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-1)' }}>My race</label>
          <input
            type="number"
            min={1}
            max={15}
            value={raceMe}
            onChange={(e) => setRaceMe(Math.max(1, parseInt(e.target.value, 10) || 1))}
            style={{ width: '4rem', padding: 'var(--space-2)', borderRadius: '6px', border: '1px solid var(--color-border)' }}
          />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-1)' }}>Opponent race</label>
          <input
            type="number"
            min={1}
            max={15}
            value={raceOpp}
            onChange={(e) => setRaceOpp(Math.max(1, parseInt(e.target.value, 10) || 1))}
            style={{ width: '4rem', padding: 'var(--space-2)', borderRadius: '6px', border: '1px solid var(--color-border)' }}
          />
        </div>
      </div>

      <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
        Score: You {myScore}/{raceMe} – Opponent {oppScore}/{raceOpp} {raceReached && '✓'}
      </p>

      <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
        {!raceReached && (
          <>
            <button
              type="button"
              onClick={() => addGame(true)}
              style={{
                padding: 'var(--space-2) var(--space-4)',
                background: 'var(--color-success)',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              I won
            </button>
            <button
              type="button"
              onClick={() => addGame(false)}
              style={{
                padding: 'var(--space-2) var(--space-4)',
                background: 'var(--color-error)',
                color: 'white',
                border: 'none',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              Opponent won
            </button>
          </>
        )}
        {gameWins.length > 0 && (
          <button
            type="button"
            onClick={removeLast}
            style={{
              padding: 'var(--space-2) var(--space-4)',
              background: 'var(--color-border)',
              color: 'var(--color-text)',
              border: 'none',
              borderRadius: '6px',
              cursor: 'pointer',
              fontWeight: 500,
            }}
          >
            Undo
          </button>
        )}
      </div>
      {gameWins.length > 0 && (
        <p style={{ fontSize: 'var(--text-xs)', fontFamily: 'monospace', color: 'var(--color-text-muted)', marginBottom: 'var(--space-4)' }}>
          {gameWins.map((w) => (w ? 'W' : 'L')).join(' ')}
        </p>
      )}

      {error && <p style={{ color: 'var(--color-error)', fontSize: 'var(--text-sm)', marginBottom: 'var(--space-2)' }}>{error}</p>}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit || submitting}
        style={{
          width: '100%',
          padding: 'var(--space-3)',
          background: canSubmit ? 'var(--color-accent)' : 'var(--color-border)',
          color: canSubmit ? 'white' : 'var(--color-text-muted)',
          border: 'none',
          borderRadius: '8px',
          fontWeight: 600,
          cursor: canSubmit && !submitting ? 'pointer' : 'not-allowed',
        }}
      >
        {submitting ? 'Submitting…' : 'Confirm & submit'}
      </button>
    </div>
  );
}
