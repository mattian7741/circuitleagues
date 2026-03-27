-- 005_add_external_opponent.sql
-- External opponent fixture for historical matches (SRC-04, SRC-05).
-- Used when opponent has no CircuitLeagues account.
--
-- Run: python db/run.py (add to scripts) or separately

BEGIN;

-- Fixture player (orphan user_id)
INSERT INTO circuitleagues.player (player_id, user_id) VALUES
    ('bbbbbbbb-0000-4000-8000-000000000000', 'aaaaaaaa-0000-4000-8000-000000000000')
ON CONFLICT (player_id) DO NOTHING;

-- External Opponent team (singles)
INSERT INTO circuitleagues.team (team_id, name) VALUES
    ('cccccccc-0000-4000-8000-000000000000', 'External Opponent')
ON CONFLICT (team_id) DO NOTHING;

INSERT INTO circuitleagues.team_member (team_id, player_id) VALUES
    ('cccccccc-0000-4000-8000-000000000000', 'bbbbbbbb-0000-4000-8000-000000000000')
ON CONFLICT (team_id, player_id) DO NOTHING;

COMMIT;
