/**
 * Sync pending matches to server when online.
 * Runs on app load and on 'online' event.
 */

import { api } from '@/core/api';
import {
  getPendingMatches,
  putMatch,
  deleteMatch,
} from '@/core/datastore';

const TOKEN_KEY = 'circuit-leagues-token';

export async function syncPendingMatches(): Promise<void> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return;

  const token = typeof localStorage !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
  if (!token) return;

  const pending = await getPendingMatches();
  for (const m of pending) {
    if (!m.encodedScore) continue;
    try {
      const matchDate = m.createdAt ? m.createdAt.slice(0, 10) : undefined;
      const res = await api.post<{ matchId: string }>(
        '/matches/submit',
        {
          encodedScore: m.encodedScore,
          opponentTeamId: m.opponentTeamId || undefined,
          matchDate,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.error || !res.data?.matchId) continue;

      const oldMatchId = m.matchId;
      const serverMatchId = res.data.matchId;
      await deleteMatch(oldMatchId);
      await putMatch({
        ...m,
        matchId: serverMatchId,
        syncStatus: 'synced',
        encodedScore: undefined,
        opponentTeamId: undefined,
      });
    } catch {
      /* skip, will retry on next online */
    }
  }
}

export function registerSyncOnOnline(): void {
  if (typeof window === 'undefined') return;
  window.addEventListener('online', () => syncPendingMatches());
}
