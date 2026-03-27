export interface Ratings {
  clr?: number | null;
}

export interface ProposedMatch {
  match_id: string;
  team_a_id: string;
  team_b_id: string;
  team_a_name: string;
  team_b_name: string;
  created_at?: string | null;
  proposed_datetime?: string | null;
  team_a_ratings?: Ratings;
  team_b_ratings?: Ratings;
  match_race_a?: number;
  match_race_b?: number;
  team_a_gender?: string | null;
  team_b_gender?: string | null;
}
