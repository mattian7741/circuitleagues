/**
 * Encoded score string: canonical match result format (SUB-07, SUB-09).
 * Format: {ratingType}|{raceA}|{raceB}|{bitset}
 * - ratingType: apa9b | apa8b | fargorate
 * - raceA, raceB: racks to win per player (e.g. 4-2)
 * - bitset: decimal integer; bit i (LSB) = 1 if team A won game i+1, else 0
 */

export const RATING_TYPES = ['apa9b', 'apa8b', 'fargorate'] as const;
export type RatingType = (typeof RATING_TYPES)[number];

export interface ParsedScore {
  ratingType: RatingType;
  raceA: number;
  raceB: number;
  bitset: number;
}

/** Build bitset from game wins: wins[i] = true if team A won game i+1 */
export function bitsetFromWins(wins: boolean[]): number {
  let n = 0;
  for (let i = 0; i < wins.length; i++) {
    if (wins[i]) n |= 1 << i;
  }
  return n >>> 0;
}

/** Get team A and B scores from bitset */
export function scoresFromBitset(bitset: number): { teamA: number; teamB: number } {
  const teamA = (bitset >>> 0).toString(2).replace(/0/g, '').length;
  const total = (bitset >>> 0).toString(2).length;
  return { teamA, teamB: total - teamA };
}

/** Encode to canonical string (race per player) */
export function encodeScore(
  ratingType: RatingType,
  raceA: number,
  raceB: number,
  bitset: number
): string {
  return `${ratingType}|${raceA}|${raceB}|${bitset}`;
}

/** Parse encoded string; throws on invalid format */
export function parseEncodedScore(s: string): ParsedScore {
  const parts = s.trim().split('|');
  if (parts.length !== 4) {
    throw new Error('Invalid encoded score: expected ratingType|raceA|raceB|bitset');
  }
  const [ratingType, raceAStr, raceBStr, bitsetStr] = parts;
  if (!RATING_TYPES.includes(ratingType as RatingType)) {
    throw new Error(`Invalid rating type: ${ratingType}`);
  }
  const raceA = parseInt(raceAStr, 10);
  if (isNaN(raceA) || raceA < 1) throw new Error(`Invalid raceA: ${raceAStr}`);
  const raceB = parseInt(raceBStr, 10);
  if (isNaN(raceB) || raceB < 1) throw new Error(`Invalid raceB: ${raceBStr}`);
  const bitset = parseInt(bitsetStr, 10);
  if (isNaN(bitset) || bitset < 0) throw new Error(`Invalid bitset: ${bitsetStr}`);
  return { ratingType: ratingType as RatingType, raceA, raceB, bitset };
}
