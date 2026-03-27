/**
 * TV splash pregame screen — split-screen versus with red/blue, silhouettes, stat overlays.
 */

import { useEffect, useState } from 'react';
import { api } from '@/core/api';
import { useAuth } from '@/features/auth/AuthContext';
import type { ProposedMatch, Ratings } from './ProposedMatch';

const AVATAR_IMAGES = {
  'self-m': '/images/self-m.png',
  'self-f': '/images/self-f.png',
  'opponent-m': '/images/opponent-m.png',
  'opponent-f': '/images/opponent-f.png',
} as const;

const RED_GLOW = '#dc2626';
const BLUE_GLOW = '#2563eb';

function fmtRating(v: number | null | undefined): string {
  if (v == null) return '—';
  return String(v);
}

function formatProposedDatetime(iso: string): string {
  try {
    const d = new Date(iso);
    const weekday = d.toLocaleDateString('en-US', { weekday: 'short' });
    const date = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const time = d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    return `${weekday}, ${date} · ${time}`;
  } catch {
    return iso;
  }
}

const STAT_ROWS = [{ key: 'clr' as const, label: 'CLR' }];

export function TinderView() {
  const { session } = useAuth();
  const [match, setMatch] = useState<ProposedMatch | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<ProposedMatch[]>('/schedule/proposed')
      .then((res) => {
        const arr = Array.isArray(res.data) ? res.data : [];
        setMatch(arr[0] ?? null);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        Loading…
      </div>
    );
  }

  if (!session?.teamId || !match) {
    return (
      <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-text-muted)' }}>
        No upcoming match. Check the schedule.
      </div>
    );
  }

  const isTeamA = match.team_a_id === session.teamId;
  const myName = isTeamA ? match.team_a_name : match.team_b_name;
  const oppName = isTeamA ? match.team_b_name : match.team_a_name;
  const myRatings: Ratings = isTeamA ? (match.team_a_ratings ?? {}) : (match.team_b_ratings ?? {});
  const oppRatings: Ratings = isTeamA ? (match.team_b_ratings ?? {}) : (match.team_a_ratings ?? {});
  const myMatchRace = isTeamA ? match.match_race_a : match.match_race_b;
  const oppMatchRace = isTeamA ? match.match_race_b : match.match_race_a;
  const myGender = isTeamA ? match.team_a_gender : match.team_b_gender;
  const oppGender = isTeamA ? match.team_b_gender : match.team_a_gender;
  const selfKey = myGender === 'female' ? 'self-f' : 'self-m';
  const oppKey = oppGender === 'female' ? 'opponent-f' : 'opponent-m';

  const myStats = [
    ...STAT_ROWS.map((r) => ({ label: r.label, value: fmtRating(myRatings[r.key]) })),
    { label: 'Match race', value: myMatchRace != null ? `Race to ${myMatchRace}` : '—' },
  ];
  const oppStats = [
    ...STAT_ROWS.map((r) => ({ label: r.label, value: fmtRating(oppRatings[r.key]) })),
    { label: 'Match race', value: oppMatchRace != null ? `Race to ${oppMatchRace}` : '—' },
  ];

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 4rem)',
        display: 'grid',
        gridTemplateColumns: '1fr auto 1fr',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Left side — You (self image as full background) */}
      <div
        style={{
          position: 'relative',
          backgroundImage: `url(${AVATAR_IMAGES[selfKey]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          minHeight: '100%',
        }}
      >
        <StatsOverlay header="You" stats={myStats} color={RED_GLOW} />
      </div>

      {/* Center — VS + date/time */}
      <div
        style={{
          width: 64,
          minHeight: '100%',
          background: 'linear-gradient(180deg, transparent, rgba(255,255,255,0.15) 50%, transparent)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--space-4)',
          gap: 'var(--space-4)',
        }}
      >
        <div
          style={{
            fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
            fontWeight: 800,
            color: '#e5e7eb',
            textShadow: '0 0 20px rgba(255,255,255,0.3), 0 2px 4px rgba(0,0,0,0.5)',
            letterSpacing: '0.05em',
            transform: 'scaleY(1.1)',
          }}
        >
          VS
        </div>
        {match.proposed_datetime && (
          <div
            style={{
              fontSize: 'var(--text-xs)',
              color: 'rgba(229,231,235,0.9)',
              textAlign: 'center',
              lineHeight: 1.3,
            }}
          >
            {formatProposedDatetime(match.proposed_datetime)}
          </div>
        )}
      </div>

      {/* Right side — Opponent (opponent image as full background) */}
      <div
        style={{
          position: 'relative',
          backgroundImage: `url(${AVATAR_IMAGES[oppKey]})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-end',
          minHeight: '100%',
        }}
      >
        <StatsOverlay header={oppName} stats={oppStats} color={BLUE_GLOW} />
      </div>
    </div>
  );
}

function StatsOverlay({
  header,
  stats,
  color,
}: {
  header: string;
  stats: { label: string; value: string }[];
  color: string;
}) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: 0,
        left: 'var(--space-3)',
        right: 'var(--space-3)',
        marginBottom: 'var(--space-4)',
        background: 'rgba(0,0,0,0.85)',
        border: `1px solid ${color}`,
        borderRadius: '12px',
        padding: 'var(--space-5)',
        zIndex: 2,
      }}
    >
      {/* Header — top-left */}
      <div
        style={{
          fontSize: 'var(--text-sm)',
          fontWeight: 700,
          letterSpacing: '0.12em',
          textTransform: 'uppercase',
          color: '#e5e7eb',
          marginBottom: 'var(--space-3)',
          textAlign: 'left',
        }}
      >
        {header}
      </div>
      {/* Separator — thin red line with horizontal glow underneath */}
      <div
        style={{
          height: 1,
          background: color,
          marginBottom: 'var(--space-3)',
          marginLeft: 'var(--space-1)',
          marginRight: 'var(--space-1)',
          position: 'relative',
          boxShadow: `0 0 16px 2px rgba(255,255,255,0.25)`,
        }}
      />
      {/* Stats rows — labels muted, values bold/bright */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {stats.map(({ label, value }, i) => (
          <div
            key={label}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingTop: 'var(--space-2)',
              paddingBottom: 'var(--space-2)',
              borderBottom: i < stats.length - 1 ? `1px solid ${color}30` : 'none',
            }}
          >
            <span
              style={{
                fontSize: 'var(--text-sm)',
                fontWeight: 600,
                color: 'rgba(200,180,160,0.9)',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
              }}
            >
              {label}
            </span>
            <span
              style={{
                fontSize: 'var(--text-base)',
                fontWeight: 700,
                color: '#f3f4f6',
              }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
