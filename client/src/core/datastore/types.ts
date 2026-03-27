/**
 * Local datastore types.
 * Structure for matches, session, and user-relevant data.
 * Architecture supports future ledger-only (no central DB).
 */

export interface StoredSession {
  identifier: string;
  userId?: string | null;
  playerId?: string | null;
  teamId?: string | null;
  token?: string | null;
  updatedAt: string;
}

export interface StoredMatch {
  matchId: string;
  rivalryId?: string | null;
  teamAId: string;
  teamBId: string;
  teamAName?: string;
  teamBName?: string;
  ratingType: string;
  state: 'pending' | 'accepted' | 'scheduled' | 'canceled' | 'completed';
  score: number;
  raceA?: number | null;
  raceB?: number | null;
  createdAt: string;
  updatedAt: string;
  /** Pending matches saved offline; contain payload for sync */
  syncStatus?: 'synced' | 'pending';
  encodedScore?: string;
  opponentTeamId?: string;
}
