-- 002_create_circuitleagues_schema.sql
-- Circuit Leagues application-domain schema.
-- Schema and its tables are co-located for isolation.
-- Depends: 001_create_user_schema.sql (FK to user.users)
--
-- Rivalries are always team vs team. A player is a "team of 1."
--
-- Run: psql $DATABASE_URL -f 002_create_circuitleagues_schema.sql

BEGIN;

CREATE SCHEMA IF NOT EXISTS circuitleagues;

-- Player
-- user_id references user.users for real players. Orphan user_id (no user row) = fixture player.
CREATE TABLE IF NOT EXISTS circuitleagues.player (
    player_id  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS player_user_id_idx ON circuitleagues.player(user_id);

COMMENT ON TABLE circuitleagues.player IS 'Player identity; one per user in Circuit Leagues. Orphan user_id = fixture (no user record).';

-- Team (player = team of 1)
CREATE TABLE IF NOT EXISTS circuitleagues.team (
    team_id   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name      TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE circuitleagues.team IS 'Team; groups players. Singles = team of 1.';

-- Team membership
CREATE TABLE IF NOT EXISTS circuitleagues.team_member (
    team_id   UUID NOT NULL REFERENCES circuitleagues.team(team_id) ON DELETE CASCADE,
    player_id UUID NOT NULL REFERENCES circuitleagues.player(player_id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (team_id, player_id)
);

CREATE INDEX IF NOT EXISTS team_member_team_id_idx ON circuitleagues.team_member(team_id);
CREATE INDEX IF NOT EXISTS team_member_player_id_idx ON circuitleagues.team_member(player_id);

COMMENT ON TABLE circuitleagues.team_member IS 'Links players to teams. Singles = one member.';

-- Rating
DO $$ BEGIN
    CREATE TYPE circuitleagues.rating_type AS ENUM ('apa9b', 'apa8b', 'fargorate');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS circuitleagues.rating (
    player_id   UUID NOT NULL REFERENCES circuitleagues.player(player_id) ON DELETE CASCADE,
    rating_type circuitleagues.rating_type NOT NULL,
    rating      INTEGER NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (player_id, rating_type)
);

CREATE INDEX IF NOT EXISTS rating_player_id_idx ON circuitleagues.rating(player_id);
CREATE INDEX IF NOT EXISTS rating_type_idx ON circuitleagues.rating(rating_type);

COMMENT ON TABLE circuitleagues.rating IS 'Player ratings by type (apa9b, apa8b, fargorate).';

-- Rivalry: relationship between two teams (matchup template).
-- No record until first swipe. Reject → terminated. Accept → pending.
-- Both accept → active. Only active rivalries can have matches.
DO $$ BEGIN
    CREATE TYPE circuitleagues.rivalry_state AS ENUM ('pending', 'active', 'terminated');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS circuitleagues.rivalry (
    rivalry_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    team_a_id  UUID NOT NULL REFERENCES circuitleagues.team(team_id),
    team_b_id  UUID NOT NULL REFERENCES circuitleagues.team(team_id),
    state      circuitleagues.rivalry_state NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT rivalry_teams_different CHECK (team_a_id != team_b_id)
);

CREATE UNIQUE INDEX IF NOT EXISTS rivalry_teams_idx ON circuitleagues.rivalry (
    LEAST(team_a_id, team_b_id), GREATEST(team_a_id, team_b_id)
);
CREATE INDEX IF NOT EXISTS rivalry_team_a_id_idx ON circuitleagues.rivalry(team_a_id);
CREATE INDEX IF NOT EXISTS rivalry_team_b_id_idx ON circuitleagues.rivalry(team_b_id);
CREATE INDEX IF NOT EXISTS rivalry_state_idx ON circuitleagues.rivalry(state);

COMMENT ON TABLE circuitleagues.rivalry IS 'Matchup template (team vs team). No record until first swipe. Reject→terminated. Accept→pending. Both accept→active. Only active can create matches.';

-- Match: instance of a rivalry with frozen ratings at match time.
-- Only createable from active rivalry. One team initiates → pending.
DO $$ BEGIN
    CREATE TYPE circuitleagues.match_state AS ENUM ('pending', 'accepted', 'scheduled', 'canceled', 'completed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

CREATE TABLE IF NOT EXISTS circuitleagues.match (
    match_id    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    rivalry_id  UUID NOT NULL REFERENCES circuitleagues.rivalry(rivalry_id),
    team_a_id   UUID NOT NULL REFERENCES circuitleagues.team(team_id),
    team_b_id   UUID NOT NULL REFERENCES circuitleagues.team(team_id),
    rating_type circuitleagues.rating_type NOT NULL,
    state       circuitleagues.match_state NOT NULL DEFAULT 'pending',
    score       INTEGER NOT NULL DEFAULT 0,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT match_teams_different CHECK (team_a_id != team_b_id)
);

CREATE INDEX IF NOT EXISTS match_rivalry_id_idx ON circuitleagues.match(rivalry_id);
CREATE INDEX IF NOT EXISTS match_team_a_id_idx ON circuitleagues.match(team_a_id);
CREATE INDEX IF NOT EXISTS match_team_b_id_idx ON circuitleagues.match(team_b_id);
CREATE INDEX IF NOT EXISTS match_state_idx ON circuitleagues.match(state);

COMMENT ON TABLE circuitleagues.match IS 'Match instance (team vs team). Freezes ratings per player in match_player_rating. Created only from active rivalry. State: pending → accepted → scheduled → completed (or canceled).';
COMMENT ON COLUMN circuitleagues.match.score IS 'Bitset: bit i = 1 if team_a won game i+1, 0 if team_b. popcount(score) = team_a score. 0 = no games played.';

-- Frozen player ratings at match time (supports singles and team matches)
CREATE TABLE IF NOT EXISTS circuitleagues.match_player_rating (
    match_id   UUID NOT NULL REFERENCES circuitleagues.match(match_id) ON DELETE CASCADE,
    team_id    UUID NOT NULL REFERENCES circuitleagues.team(team_id),
    player_id  UUID NOT NULL REFERENCES circuitleagues.player(player_id),
    rating     INTEGER NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (match_id, team_id, player_id)
);

CREATE INDEX IF NOT EXISTS match_player_rating_match_id_idx ON circuitleagues.match_player_rating(match_id);
CREATE INDEX IF NOT EXISTS match_player_rating_team_id_idx ON circuitleagues.match_player_rating(team_id);
CREATE INDEX IF NOT EXISTS match_player_rating_player_id_idx ON circuitleagues.match_player_rating(player_id);

COMMENT ON TABLE circuitleagues.match_player_rating IS 'Frozen player rating at match time. team_id must be match.team_a_id or match.team_b_id (enforced by app).';

COMMIT;
