/**
 * Trend charts: win rate over time, recent form.
 */

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
} from 'recharts';

interface Match {
  match_id: string;
  team_a_id: string;
  team_b_id: string;
  score: number | string;
  race_a?: number | null;
  race_b?: number | null;
  created_at?: string | null;
}

function popcount(n: number): number {
  return (n >>> 0).toString(2).replace(/0/g, '').length;
}

function didWin(m: Match, myTeamId: string): boolean {
  const score = Number(m.score) || 0;
  const total = score > 0 ? score.toString(2).length : 0;
  const aWins = popcount(score);
  const bWins = total - aWins;
  const ra = m.race_a ?? 5;
  const rb = m.race_b ?? 5;
  if (m.team_a_id === myTeamId) return aWins >= ra;
  return bWins >= rb;
}

export function TrendChart({
  matches,
  teamId,
}: {
  matches: Match[];
  teamId: string;
}) {
  if (!matches.length || !teamId) return null;

  const chronological = [...matches].reverse();
  const withResult = chronological.map((m) => ({
    ...m,
    won: didWin(m, teamId),
    date: m.created_at ? new Date(m.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '',
  }));

  const cumulativeData = withResult.map((m, i) => {
    const slice = withResult.slice(0, i + 1);
    const wins = slice.filter((x) => x.won).length;
    return {
      index: i + 1,
      match: `#${i + 1}`,
      winRate: Math.round((wins / slice.length) * 100),
      date: m.date,
    };
  });

  const recent = withResult.slice(-10);
  const recentForm = recent.map((m, i) => ({
    match: withResult.length - recent.length + i + 1,
    result: m.won ? 1 : 0,
    fill: m.won ? 'var(--color-success)' : 'var(--color-error)',
  }));

  return (
    <div style={{ marginBottom: 'var(--space-8)' }}>
      <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
        Win rate trend
      </h3>
      <div style={{ height: 180, width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={cumulativeData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis
              dataKey="match"
              stroke="var(--color-text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              domain={[0, 100]}
              stroke="var(--color-text-muted)"
              fontSize={11}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{
                background: 'var(--color-bg-elevated)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
              }}
              labelStyle={{ color: 'var(--color-text)' }}
              formatter={(value: number) => [`${value}%`, 'Win rate']}
              labelFormatter={(_, payload) => payload?.[0]?.payload?.date ?? ''}
            />
            <Line
              type="monotone"
              dataKey="winRate"
              stroke="var(--color-accent)"
              strokeWidth={2}
              dot={{ fill: 'var(--color-accent)', strokeWidth: 0, r: 3 }}
              activeDot={{ r: 5, fill: 'var(--color-accent)' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {recentForm.length > 0 && (
        <>
          <h3 style={{ fontSize: 'var(--text-base)', fontWeight: 600, marginBottom: 'var(--space-3)', marginTop: 'var(--space-6)' }}>
            Recent form
          </h3>
          <div style={{ height: 56, width: '100%' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={recentForm} margin={{ top: 0, right: 5, left: 5, bottom: 0 }}>
                <XAxis dataKey="match" hide />
                <YAxis domain={[0, 1]} hide />
                <Bar dataKey="result" radius={[4, 4, 0, 0]} barSize={24} maxBarSize={32}>
                  {recentForm.map((entry, i) => (
                    <Cell key={i} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-4)', marginTop: 'var(--space-2)', fontSize: 'var(--text-xs)', color: 'var(--color-text-muted)' }}>
            <span>■ Win</span>
            <span>■ Loss</span>
          </div>
        </>
      )}
    </div>
  );
}
