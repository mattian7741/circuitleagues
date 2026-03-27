/**
 * Profile: Stats, Read, areas to work on. Flashy, classy, shareable.
 */

import { useEffect, useState } from 'react';
import { api } from '@/core/api';
import { useAuth } from '@/features/auth/AuthContext';
import { TrendChart } from './TrendChart';

const TOKEN_KEY = 'circuit-leagues-token';

interface MatchRecord {
  match_id: string;
  team_a_id: string;
  team_b_id: string;
  score: number | string;
  race_a?: number | null;
  race_b?: number | null;
  created_at?: string | null;
}

interface ProfileStats {
  match_count: number;
  win_rate: number;
  closing_rate: number | null;
  comeback_rate: number | null;
  collapse_rate: number | null;
  consistency: number;
  trend: string;
  labels: string[];
  narrative: string;
  areas_to_work_on: string[];
}

export function ProfileView() {
  const { session } = useAuth();
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setError('Sign in to see your Read');
      setLoading(false);
      return;
    }
    const auth = { headers: { Authorization: `Bearer ${token}` } };
    Promise.all([
      api.get<ProfileStats>('/profile/stats', auth),
      api.get<MatchRecord[]>('/matches', auth),
    ])
      .then(([statsRes, matchesRes]) => {
        if (statsRes.data) setStats(statsRes.data);
        if (statsRes.error) setError(statsRes.error.message ?? 'Failed to load');
        if (matchesRes.data) setMatches(Array.isArray(matchesRes.data) ? matchesRes.data : []);
      })
      .catch(() => setError('Failed to load'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading your Read…
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-error)' }}>
        {error ?? 'Could not load profile'}
      </div>
    );
  }

  return (
    <div style={{ padding: 'var(--space-6)', maxWidth: '28rem', margin: '0 auto' }}>
      <h1 style={{ fontSize: 'var(--text-2xl)', fontWeight: 700, marginBottom: 'var(--space-2)' }}>
        Your Read
      </h1>
      <p style={{ color: 'var(--color-text-muted)', marginBottom: 'var(--space-8)' }}>
        {stats.match_count} match{stats.match_count !== 1 ? 'es' : ''} recorded
      </p>

      {/* Stats grid - flashy cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: 'var(--space-4)',
          marginBottom: 'var(--space-8)',
        }}
      >
        <StatCard
          label="Win rate"
          value={`${(stats.win_rate * 100).toFixed(0)}%`}
          highlight
        />
        <StatCard
          label="Trend"
          value={stats.trend.charAt(0).toUpperCase() + stats.trend.slice(1)}
          subtitle={stats.trend === 'improving' ? '↑' : stats.trend === 'slipping' ? '↓' : '→'}
        />
        {stats.closing_rate != null && (
          <StatCard
            label="Closing"
            value={`${(stats.closing_rate * 100).toFixed(0)}%`}
            subtitle="When it matters"
          />
        )}
        {stats.comeback_rate != null && (
          <StatCard
            label="Comebacks"
            value={`${(stats.comeback_rate * 100).toFixed(0)}%`}
            subtitle="Wins from behind"
          />
        )}
      </div>

      {/* Trend charts */}
      {session?.teamId && (
        <TrendChart matches={matches} teamId={session.teamId} />
      )}

      {/* Labels */}
      {stats.labels.length > 0 && (
        <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap', marginBottom: 'var(--space-6)' }}>
          {stats.labels.map((l) => (
            <span
              key={l}
              style={{
                padding: 'var(--space-1) var(--space-3)',
                borderRadius: '999px',
                background: 'var(--color-accent)',
                color: 'white',
                fontSize: 'var(--text-sm)',
                fontWeight: 500,
              }}
            >
              {l}
            </span>
          ))}
        </div>
      )}

      {/* Narrative */}
      <div
        style={{
          padding: 'var(--space-6)',
          background: 'var(--color-bg-elevated)',
          borderRadius: '12px',
          borderLeft: '4px solid var(--color-accent)',
          marginBottom: 'var(--space-8)',
        }}
      >
        <p style={{ fontSize: 'var(--text-lg)', lineHeight: 1.5, fontWeight: 500 }}>
          {stats.narrative}
        </p>
      </div>

      {/* Areas to work on */}
      <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)' }}>
        Areas to work on
      </h3>
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {stats.areas_to_work_on.map((area, i) => (
          <li
            key={i}
            style={{
              padding: 'var(--space-3)',
              marginBottom: 'var(--space-2)',
              background: 'var(--color-bg-elevated)',
              borderRadius: '8px',
              fontSize: 'var(--text-sm)',
              lineHeight: 1.5,
            }}
          >
            {area}
          </li>
        ))}
      </ul>
    </div>
  );
}

function StatCard({
  label,
  value,
  subtitle,
  highlight,
}: {
  label: string;
  value: string;
  subtitle?: string;
  highlight?: boolean;
}) {
  return (
    <div
      style={{
        padding: 'var(--space-4)',
        background: highlight ? 'linear-gradient(135deg, var(--color-accent) 0%, #6366f1 100%)' : 'var(--color-bg-elevated)',
        borderRadius: '12px',
        color: highlight ? 'white' : 'var(--color-text)',
      }}
    >
      <div style={{ fontSize: 'var(--text-xs)', opacity: highlight ? 0.9 : 0.7, marginBottom: 'var(--space-1)' }}>
        {label}
      </div>
      <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>
        {value}
        {subtitle && (
          <span style={{ fontSize: 'var(--text-sm)', marginLeft: 'var(--space-1)', opacity: 0.8 }}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
