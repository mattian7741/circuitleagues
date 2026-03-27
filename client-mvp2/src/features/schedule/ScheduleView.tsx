/**
 * Match schedule list view — proposed matches lined up.
 */

import { useEffect, useState } from 'react';
import { api } from '@/core/api';
import { useAuth } from '@/features/auth/AuthContext';
import type { ProposedMatch } from './ProposedMatch';

export function ScheduleView() {
  const { session } = useAuth();
  const [matches, setMatches] = useState<ProposedMatch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<ProposedMatch[]>('/schedule/proposed')
      .then((res) => {
        if (res.data) setMatches(Array.isArray(res.data) ? res.data : []);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading your schedule…
      </div>
    );
  }

  if (!session?.teamId) return null;

  const myTeamId = session.teamId;

  return (
    <div style={{ padding: 'var(--space-4)' }}>
      <h2 style={{ fontSize: 'var(--text-lg)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
        Your match schedule
      </h2>
      {matches.length === 0 ? (
        <p style={{ color: 'var(--color-text-muted)', fontSize: 'var(--text-sm)' }}>
          No matches scheduled yet. More opponents will appear as the network grows.
        </p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
          {matches.map((m, i) => {
            const opponentName = m.team_a_id === myTeamId ? m.team_b_name : m.team_a_name;
            return (
              <li
                key={m.match_id}
                style={{
                  padding: 'var(--space-4)',
                  marginBottom: 'var(--space-2)',
                  background: 'var(--color-bg-elevated)',
                  borderRadius: '12px',
                  borderLeft: '4px solid var(--color-accent)',
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 'var(--text-base)' }}>
                  Match {i + 1} — vs {opponentName}
                </div>
                <div style={{ fontSize: 'var(--text-sm)', color: 'var(--color-text-muted)', marginTop: 'var(--space-1)' }}>
                  Proposed
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
