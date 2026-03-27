/**
 * Match view: static historical or static pending (MAT-09, MAT-10, MAT-11).
 */

import { useEffect, useState } from 'react';
import { api } from '@/core/api';
import { getMatches } from '@/core/datastore';

const TOKEN_KEY = 'circuit-leagues-token';

interface FrozenRating {
  team_id: string;
  player_id: string;
  rating: number;
}

interface MatchDetail {
  match_id: string;
  rivalry_id: string | null;
  team_a_id: string;
  team_b_id: string;
  team_a_name: string;
  team_b_name: string;
  state: string;
  score: number;
  rating_type: string;
  race_a: number | null;
  race_b: number | null;
  created_at: string | null;
  frozen_ratings: FrozenRating[];
}

function scoreDisplay(score: number, _raceA?: number | null, raceB?: number | null): string {
  const a = (score >>> 0).toString(2).replace(/0/g, '').length;
  if (score === 0) {
    return raceB != null ? `0–${raceB}` : '0–0';
  }
  const total = score.toString(2).length;
  const b = total - a;
  return `${a}–${b}`;
}

function isHistorical(state: string): boolean {
  return state === 'completed' || state === 'canceled';
}

interface MatchViewProps {
  matchId: string;
  onBack: () => void;
}

export function MatchView({ matchId, onBack }: MatchViewProps) {
  const [match, setMatch] = useState<MatchDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadFromLocal = async () => {
      try {
        const local = await getMatches();
        const stored = local.find((m) => m.matchId === matchId);
        if (stored) {
          setMatch({
            match_id: stored.matchId,
            rivalry_id: stored.rivalryId ?? null,
            team_a_id: stored.teamAId,
            team_b_id: stored.teamBId,
            team_a_name: stored.teamAName ?? 'Team A',
            team_b_name: stored.teamBName ?? 'Team B',
            state: stored.state,
            score: stored.score,
            rating_type: stored.ratingType,
            race_a: stored.raceA ?? null,
            race_b: stored.raceB ?? null,
            created_at: stored.createdAt,
            frozen_ratings: [],
          });
          setError(null);
          return true;
        }
      } catch {
        /* ignore */
      }
      return false;
    };

    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    const init = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    api
      .get<MatchDetail>(`/matches/${matchId}`, init)
      .then(async (res) => {
        if (res.data) {
          setMatch(res.data);
          setError(null);
          return;
        }
        const found = await loadFromLocal();
        if (!found) setError(res.error?.message ?? 'Not found');
      })
      .catch(async () => {
        const found = await loadFromLocal();
        if (!found) setError('Failed to load. You may be offline.');
      })
      .finally(() => setLoading(false));
  }, [matchId]);

  if (loading) {
    return (
      <div style={{ paddingBlock: 'var(--space-6)' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Loading match…</p>
      </div>
    );
  }

  if (error || !match) {
    return (
      <div style={{ paddingBlock: 'var(--space-6)' }}>
        <p style={{ color: 'var(--color-error)' }}>{error ?? 'Match not found'}</p>
        <button
          type="button"
          onClick={onBack}
          style={{
            marginTop: 'var(--space-4)',
            padding: 'var(--space-2) var(--space-4)',
            fontSize: 'var(--text-base)',
            color: 'var(--color-text)',
            backgroundColor: 'var(--color-border)',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
          }}
        >
          Back to list
        </button>
      </div>
    );
  }

  const ratingA = match.frozen_ratings.find((r) => r.team_id === match.team_a_id);
  const ratingB = match.frozen_ratings.find((r) => r.team_id === match.team_b_id);
  const modeLabel = isHistorical(match.state) ? 'Historical' : 'Pending';

  return (
    <div style={{ paddingBlock: 'var(--space-6)' }}>
      <button
        type="button"
        onClick={onBack}
        style={{
          marginBottom: 'var(--space-4)',
          padding: 'var(--space-2) var(--space-3)',
          fontSize: 'var(--text-sm)',
          color: 'var(--color-text-muted)',
          backgroundColor: 'transparent',
          border: '1px solid var(--color-border)',
          borderRadius: '6px',
          cursor: 'pointer',
        }}
      >
        ← Back to list
      </button>

      <div
        style={{
          padding: 'var(--space-6)',
          backgroundColor: 'var(--color-bg-elevated)',
          borderRadius: '8px',
          marginBottom: 'var(--space-4)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 'var(--space-4)',
          }}
        >
          <h2 style={{ fontSize: 'var(--text-xl)', fontWeight: 600 }}>
            {match.team_a_name} vs {match.team_b_name}
          </h2>
          <span
            style={{
              fontSize: 'var(--text-sm)',
              padding: '4px 10px',
              borderRadius: '6px',
              backgroundColor: 'var(--color-border)',
            }}
          >
            {match.state}
          </span>
        </div>

        <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginBottom: 'var(--space-2)' }}>
          {modeLabel} · {match.rating_type}
          {match.race_a != null && match.race_b != null && (
            <> · Race to {match.race_a}–{match.race_b}</>
          )}
          {match.created_at && (() => {
            const d = new Date(match.created_at);
            return !Number.isNaN(d.getTime()) ? ` · ${d.toLocaleDateString()}` : null;
          })()}
        </p>

        {isHistorical(match.state) && (
          <p style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Final score: {scoreDisplay(match.score, match.race_a, match.race_b)}
          </p>
        )}

        {match.frozen_ratings.length > 0 && (
          <div style={{ marginTop: 'var(--space-4)' }}>
            <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
              Frozen ratings
            </h3>
            <div style={{ display: 'flex', gap: 'var(--space-6)', flexWrap: 'wrap' }}>
              <span>
                {match.team_a_name}: {ratingA?.rating ?? '—'}
              </span>
              <span>
                {match.team_b_name}: {ratingB?.rating ?? '—'}
              </span>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
