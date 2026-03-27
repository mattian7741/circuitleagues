/**
 * Marketplace mode: teams and players.
 */

import { useEffect, useState } from 'react';
import { api } from '@/core/api';

interface Team {
  team_id: string;
  name: string;
  created_at: string | null;
}

interface Player {
  player_id: string;
  user_id: string;
  ratings: { rating_type: string; rating: number }[];
}

export function MarketplaceView() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([api.get<Team[]>('/teams'), api.get<Player[]>('/players')])
      .then(([teamsRes, playersRes]) => {
        if (teamsRes.data) setTeams(teamsRes.data);
        if (teamsRes.error) setError(teamsRes.error.message);
        if (playersRes.data) setPlayers(playersRes.data);
        if (playersRes.error && !teamsRes.error) setError(playersRes.error.message);
      })
      .catch((err) => setError(err?.message ?? 'Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ paddingBlock: 'var(--space-6)' }}>
        <p style={{ color: 'var(--color-text-muted)' }}>Loading…</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ paddingBlock: 'var(--space-6)' }}>
        <p style={{ color: 'var(--color-error)', marginBottom: 'var(--space-2)' }}>{error}</p>
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          Ensure the DB scripts have been run (npm run db:run, npm run db:fixtures) and the server
          is connected to Neon.
        </p>
      </div>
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
        Marketplace
      </h2>
      <p style={{ color: 'var(--color-text-muted)', maxWidth: '50ch', marginBottom: 'var(--space-6)' }}>
        Find suitable opponents. Best matches by fit rating, location, and more.
      </p>

      <section style={{ marginBottom: 'var(--space-6)' }}>
        <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
          Teams
        </h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {teams.map((t) => (
            <li
              key={t.team_id}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                backgroundColor: 'var(--color-bg-elevated)',
                borderRadius: '6px',
                marginBottom: 'var(--space-1)',
              }}
            >
              {t.name}
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h3 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-2)' }}>
          Players
        </h3>
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {players.map((p) => (
            <li
              key={p.player_id}
              style={{
                padding: 'var(--space-2) var(--space-3)',
                backgroundColor: 'var(--color-bg-elevated)',
                borderRadius: '6px',
                marginBottom: 'var(--space-1)',
              }}
            >
              <span style={{ fontFamily: 'monospace', fontSize: 'var(--text-xs)' }}>
                {p.player_id.slice(0, 8)}…
              </span>
              {p.ratings?.length ? (
                <span style={{ marginLeft: 'var(--space-2)', color: 'var(--color-text-muted)' }}>
                  {p.ratings.map((r) => `${r.rating_type}: ${r.rating}`).join(', ')}
                </span>
              ) : null}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
