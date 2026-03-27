/**
 * Data Submission: manual historical entry (SUB-02, SUB-06, SUB-07, SUB-09).
 * Match Source (SRC-04, SRC-05, SRC-14): asymmetric; non-member opponent; partial data OK.
 */

import { useState, useEffect } from 'react';
import { useAuth } from '@/features/auth';
import { api } from '@/core/api';
import { putMatch } from '@/core/datastore';
import {
  RATING_TYPES,
  type RatingType,
  bitsetFromWins,
  encodeScore,
} from 'shared';

const EXTERNAL_OPPONENT_ID = 'cccccccc-0000-4000-8000-000000000000';

interface Team {
  team_id: string;
  name: string;
}

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 'var(--text-sm)',
  fontWeight: 500,
  marginBottom: 'var(--space-1)',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: '16rem',
  padding: 'var(--space-2) var(--space-3)',
  fontSize: 'var(--text-base)',
  border: '1px solid var(--color-border)',
  borderRadius: '6px',
  marginBottom: 'var(--space-4)',
};

const buttonStyle: React.CSSProperties = {
  padding: 'var(--space-2) var(--space-4)',
  fontSize: 'var(--text-base)',
  fontWeight: 500,
  color: 'var(--color-bg)',
  backgroundColor: 'var(--color-text)',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
};

export function DataSubmissionView() {
  const { session, logout } = useAuth();
  const [ratingType, setRatingType] = useState<RatingType>('apa9b');
  const [raceMe, setRaceMe] = useState(5);
  const [raceOpponent, setRaceOpponent] = useState(5);
  const [matchDate, setMatchDate] = useState<string>(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [opponentTeamId, setOpponentTeamId] = useState<string>(EXTERNAL_OPPONENT_ID);
  const [teams, setTeams] = useState<Team[]>([]);
  const [gameWins, setGameWins] = useState<boolean[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const token = typeof localStorage !== 'undefined' ? localStorage.getItem('circuit-leagues-token') : null;

  useEffect(() => {
    api.get<Team[]>('/teams').then((res) => {
      if (res.data) setTeams(res.data);
    });
  }, []);

  const addGame = (iWon: boolean) => {
    setGameWins((w) => [...w, iWon]);
    setError(null);
  };

  const removeLastGame = () => {
    setGameWins((w) => w.slice(0, -1));
  };

  const myScore = gameWins.filter((w) => w).length;
  const oppScore = gameWins.filter((w) => !w).length;

  const raceReached = myScore === raceMe || oppScore === raceOpponent;
  const canSubmit = gameWins.length > 0 && raceReached;

  const opponentName =
    opponentTeamId === EXTERNAL_OPPONENT_ID
      ? 'External opponent'
      : teams.find((t) => t.team_id === opponentTeamId)?.name ?? 'Opponent';

  const handleSubmit = async () => {
    if (!canSubmit || !token) return;
    setSubmitting(true);
    setError(null);
    setSuccess(null);
    const bitset = bitsetFromWins(gameWins);
    const encoded = encodeScore(ratingType, raceMe, raceOpponent, bitset);
    const createdAt = `${matchDate}T12:00:00.000Z`;
    const now = new Date().toISOString();
    const teamAId = session?.teamId ?? 'unknown';
    const teamBId = opponentTeamId || EXTERNAL_OPPONENT_ID;

    try {
      const res = await api.post<{ matchId: string }>(
        '/matches/submit',
        {
          encodedScore: encoded,
          opponentTeamId: opponentTeamId || undefined,
          matchDate,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.error) {
        if (res.error?.code === 'UNAUTHORIZED') {
          await logout();
          setError('Session expired. Please sign in again.');
        } else {
          setError(res.error.message ?? 'Submit failed');
        }
        return;
      }
      const matchId = res.data?.matchId ?? crypto.randomUUID();
      await putMatch({
        matchId,
        teamAId,
        teamBId,
        teamAName: 'My team',
        teamBName: opponentName,
        ratingType,
        state: 'completed',
        score: bitset,
        raceA: raceMe,
        raceB: raceOpponent,
        createdAt,
        updatedAt: now,
        syncStatus: 'synced',
      });
      setSuccess(`Match recorded. ID: ${matchId}`);
      setGameWins([]);
    } catch {
      const localMatchId = crypto.randomUUID();
      await putMatch({
        matchId: localMatchId,
        teamAId,
        teamBId,
        teamAName: 'My team',
        teamBName: opponentName,
        ratingType,
        state: 'completed',
        score: bitset,
        raceA: raceMe,
        raceB: raceOpponent,
        createdAt,
        updatedAt: now,
        syncStatus: 'pending',
        encodedScore: encoded,
        opponentTeamId: opponentTeamId || undefined,
      });
      setSuccess('Saved locally. Will sync when online.');
      setGameWins([]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ paddingBlock: 'var(--space-6)' }}>
      <h2
        style={{
          fontSize: 'var(--text-xl)',
          fontWeight: 600,
          marginBottom: 'var(--space-4)',
        }}
      >
        Data Submission
      </h2>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: '50ch', marginBottom: 'var(--space-6)' }}>
        Submit a completed or historical match. Set each player&apos;s race, then record rack-by-rack who won.
      </p>

      <div style={{ marginBottom: 'var(--space-6)' }}>
        <label style={labelStyle}>Format</label>
        <select
          style={inputStyle}
          value={ratingType}
          onChange={(e) => setRatingType(e.target.value as RatingType)}
        >
          {RATING_TYPES.map((rt) => (
            <option key={rt} value={rt}>
              {rt}
            </option>
          ))}
        </select>

        <label style={labelStyle}>Opponent</label>
        <select
          style={inputStyle}
          value={opponentTeamId}
          onChange={(e) => setOpponentTeamId(e.target.value)}
        >
          <option value={EXTERNAL_OPPONENT_ID}>External opponent</option>
          {teams
            .filter((t) => t.team_id !== session?.teamId && t.team_id !== EXTERNAL_OPPONENT_ID)
            .map((t) => (
              <option key={t.team_id} value={t.team_id}>
                {t.name}
              </option>
            ))}
        </select>

        <label style={labelStyle}>Match date</label>
        <input
          type="date"
          value={matchDate}
          onChange={(e) => setMatchDate(e.target.value)}
          style={inputStyle}
        />

        <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap', marginBottom: 'var(--space-4)' }}>
          <div>
            <label style={labelStyle}>My race</label>
            <input
              type="number"
              min={1}
              max={15}
              value={raceMe}
              onChange={(e) => setRaceMe(Math.max(1, parseInt(e.target.value, 10) || 1))}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Opponent&apos;s race</label>
            <input
              type="number"
              min={1}
              max={15}
              value={raceOpponent}
              onChange={(e) => setRaceOpponent(Math.max(1, parseInt(e.target.value, 10) || 1))}
              style={inputStyle}
            />
          </div>
        </div>

        <label style={labelStyle}>Rack sequence</label>
        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
          Score: You {myScore}/{raceMe} – Opponent {oppScore}/{raceOpponent} {raceReached && '✓'}
        </p>
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-2)' }}>
          {!raceReached && (
            <>
              <button
                type="button"
                className="touch-target"
                style={{ ...buttonStyle, backgroundColor: 'var(--color-success)' }}
                onClick={() => addGame(true)}
              >
                I won
              </button>
              <button
                type="button"
                className="touch-target"
                style={{ ...buttonStyle, backgroundColor: 'var(--color-error)' }}
                onClick={() => addGame(false)}
              >
                Opponent won
              </button>
            </>
          )}
          {gameWins.length > 0 && (
            <button
              type="button"
              className="touch-target"
              style={{ ...buttonStyle, backgroundColor: 'var(--color-border)', color: 'var(--color-text)' }}
              onClick={removeLastGame}
            >
              Undo last
            </button>
          )}
        </div>
        {gameWins.length > 0 && (
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)', fontFamily: 'monospace' }}>
            {gameWins.map((w) => (w ? 'W' : 'L')).join(' ')}
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
        <button
          type="button"
          className="touch-target"
          style={buttonStyle}
          disabled={!canSubmit || submitting}
          onClick={handleSubmit}
        >
          {submitting ? 'Submitting…' : 'Submit match'}
        </button>
      </div>

      {error && (
        <p style={{ color: 'var(--color-error)', marginTop: 'var(--space-4)' }}>{error}</p>
      )}
      {success && (
        <p style={{ color: 'var(--color-success)', marginTop: 'var(--space-4)' }}>{success}</p>
      )}
    </div>
  );
}
