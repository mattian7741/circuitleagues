/**
 * Profile types — league-aware affiliations, schedule slots.
 */

export type KnownLeague = 'apa' | 'fargo';

export interface ApaAffiliation {
  league: 'apa';
  member_id: string;
  apa8?: number | null;
  apa9?: number | null;
  robustness?: number | null;
}

export interface FargoAffiliation {
  league: 'fargo';
  member_id: string;
  rating: number;
  robustness?: number | null;
}

export interface CustomAffiliation {
  league: 'custom';
  name: string;
  format?: string;
  member_id?: string;
  rating: number;
  scale_min: number;
  scale_max: number;
}

export type LeagueAffiliation = ApaAffiliation | FargoAffiliation | CustomAffiliation;

export interface ScheduleSlot {
  weekdays: number[]; // 0=Sun .. 6=Sat
  start: string; // "HH:MM"
  end: string; // "HH:MM"
}

export interface ScheduleSlots {
  whitelist: ScheduleSlot[];
  blacklist: ScheduleSlot[];
}
