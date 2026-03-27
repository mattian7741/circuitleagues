/**
 * Match list and view: matches in which the user participates (MAT-07, MAT-08).
 * Match view for static historical/pending (MAT-09, MAT-10, MAT-11).
 */

import { useEffect, useState } from 'react';
import { api } from '@/core/api';
import { getMatches, putMatch } from '@/core/datastore';
import type { StoredMatch } from '@/core/datastore';
import { MatchView } from './MatchView';

const TOKEN_KEY = 'circuit-leagues-token';

function storedToMatch(s: StoredMatch): Match {
  return {
    match_id: s.matchId,
    rivalry_id: s.rivalryId ?? null,
    team_a_id: s.teamAId,
    team_b_id: s.teamBId,
    team_a_name: s.teamAName ?? 'Team A',
    team_b_name: s.teamBName ?? 'Team B',
    state: s.state,
    score: s.score,
    rating_type: s.ratingType,
    race_a: s.raceA ?? null,
    race_b: s.raceB ?? null,
    created_at: s.createdAt,
  };
}

function matchToStored(m: Match, now: string): StoredMatch {
  return {
    matchId: m.match_id,
    rivalryId: m.rivalry_id,
    teamAId: m.team_a_id,
    teamBId: m.team_b_id,
    teamAName: m.team_a_name,
    teamBName: m.team_b_name,
    state: m.state as StoredMatch['state'],
    score: m.score,
    ratingType: m.rating_type,
    raceA: m.race_a,
    raceB: m.race_b,
    createdAt: m.created_at ?? now,
    updatedAt: now,
    syncStatus: 'synced',
  };
}

interface Match {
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

export function MatchesView() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedMatchId, setSelectedMatchId] = useState<string | null>(null);

  useEffect(() => {
    const token =
      typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    const init = token ? { headers: { Authorization: `Bearer ${token}` } } : undefined;
    api
      .get<Match[]>('/matches', init)
      .then(async (res) => {
        if (res.data) {
          const now = new Date().toISOString();
          for (const m of res.data) {
            try {
              await putMatch(matchToStored(m, now));
            } catch {
              /* ignore cache write failure */
            }
          }
          const pending = await getMatches().then((ms) =>
            ms.filter((m) => m.syncStatus === 'pending')
          );
          const serverIds = new Set(res.data.map((m) => m.match_id));
          const merged = [
            ...res.data,
            ...pending.filter((p) => !serverIds.has(p.matchId)).map(storedToMatch),
          ].sort(
            (a, b) =>
              new Date(b.created_at ?? 0).getTime() -
              new Date(a.created_at ?? 0).getTime()
          );
          setMatches(merged);
          setError(null);
        }
        if (res.error) setError(res.error.message ?? 'Failed to load');
      })
      .catch(async () => {
        try {
          const local = await getMatches();
          const matches = local
            .map(storedToMatch)
            .sort(
              (a, b) =>
                new Date(b.created_at ?? 0).getTime() -
                new Date(a.created_at ?? 0).getTime()
            );
          setMatches(matches);
          setError(null);
        } catch {
          setError('Failed to load. You may be offline.');
        }
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ paddingBlock: 'var(--space-6)' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Loading matches…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ paddingBlock: 'var(--space-6)' }}>
        <p style={{ color: 'var(--color-error)' }}>{error}</p>
      </div>
    );
  }

  if (selectedMatchId) {
    return (
      <MatchView
        matchId={selectedMatchId}
        onBack={() => setSelectedMatchId(null)}
      />
    );
  }

  return (
    <div style={{ paddingBlock: 'var(--space-6)' }}>
      <h2
        style={{
          fontSize: 'var(--text-xl)',
          fontWeight: 600,
          marginBottom: 'var(--space-4)',
        }}
      >
        Matches
      </h2>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-6)' }}>
        Matches you&apos;ve played (all states).
      </p>

      {matches.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)' }}>No matches yet.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {matches.map((m) => (
            <li
              key={m.match_id}
              role="button"
              tabIndex={0}
              onClick={() => setSelectedMatchId(m.match_id)}
              onKeyDown={(e) => e.key === 'Enter' && setSelectedMatchId(m.match_id)}
              style={{
                padding: 'var(--space-3)',
                backgroundColor: 'var(--color-bg-elevated)',
                borderRadius: '6px',
                marginBottom: 'var(--space-2)',
                cursor: 'pointer',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span>
                  <strong>{m.team_a_name}</strong> vs <strong>{m.team_b_name}</strong>
                </span>
                <span
                  style={{
                    fontSize: 'var(--text-sm)',
                    padding: '2px 8px',
                    borderRadius: '4px',
                    backgroundColor: 'var(--color-border)',
                  }}
                >
                  {m.state}
                </span>
              </div>
              <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                {scoreDisplay(m.score, m.race_a, m.race_b)} · {m.rating_type}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
