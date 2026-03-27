-- 009_mvp2_profile.sql
-- MVP2: Player profile. Presented on first login; all fields optional.
-- Matchmaking needs sufficient data; partial data is acceptable.
-- Run: psql $DATABASE_URL -f 009_mvp2_profile.sql

BEGIN;

CREATE TABLE IF NOT EXISTS circuitleagues.profile (
    player_id                UUID PRIMARY KEY REFERENCES circuitleagues.player(player_id) ON DELETE CASCADE,
    full_name                TEXT,
    name_aliases             TEXT[] DEFAULT '{}',
    league_info              JSONB DEFAULT '[]',
    date_of_birth            DATE,
    gender                   TEXT,
    zip_code                 TEXT,
    schedule_availability    TEXT,
    preferred_formats        TEXT[] DEFAULT '{}',
    avoid_formats            TEXT[] DEFAULT '{}',
    skill_range_plus_minus   INTEGER,
    match_frequency          TEXT,
    profile_seen             BOOLEAN NOT NULL DEFAULT false,
    created_at               TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at               TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS profile_player_id_idx ON circuitleagues.profile(player_id);
CREATE INDEX IF NOT EXISTS profile_zip_code_idx ON circuitleagues.profile(zip_code) WHERE zip_code IS NOT NULL;

COMMENT ON TABLE circuitleagues.profile IS 'Player profile for matchmaking. Full name for APA/Fargo sheets; league_info for other leagues; zip for distance; availability for scheduling.';
COMMENT ON COLUMN circuitleagues.profile.league_info IS 'Array of {category, league_name, format, member_id, last_rating, robustness}. E.g. cue sports, APA, 8b, #123, 5, 12.';
COMMENT ON COLUMN circuitleagues.profile.profile_seen IS 'True after user has viewed/saved profile at least once (first-login flow).';
COMMENT ON COLUMN circuitleagues.profile.skill_range_plus_minus IS 'Match within ±n of own CLR. E.g. 2 = accept 2 levels above/below.';
COMMENT ON COLUMN circuitleagues.profile.match_frequency IS 'Preferred frequency: once_week, twice_week, once_month.';

COMMIT;
