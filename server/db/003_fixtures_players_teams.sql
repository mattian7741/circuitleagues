-- 003_fixtures_players_teams.sql
-- Fake fixture data for players and teams.
-- Fixture players use user_ids that do NOT exist in user.users (no FK).
-- Distinguishable: LEFT JOIN user.users ON player.user_id ... WHERE user_id IS NULL = fixtures.
--
-- Depends: 001_create_user_schema.sql, 002_create_circuitleagues_schema.sql
-- Run: psql $DATABASE_URL -f 003_fixtures_players_teams.sql

BEGIN;

-- Fixture players: user_ids are UUIDs that do NOT exist in user.users (no FK).
-- Deterministic UUIDs so script is idempotent.
-- To find fixture players: SELECT * FROM circuitleagues.player p LEFT JOIN "user".users u ON p.user_id = u.user_id WHERE u.user_id IS NULL;
INSERT INTO circuitleagues.player (player_id, user_id) VALUES
    ('bbbbbbbb-0001-4000-8000-000000000001', 'aaaaaaaa-0001-4000-8000-000000000001'),
    ('bbbbbbbb-0002-4000-8000-000000000002', 'aaaaaaaa-0002-4000-8000-000000000002'),
    ('bbbbbbbb-0003-4000-8000-000000000003', 'aaaaaaaa-0003-4000-8000-000000000003'),
    ('bbbbbbbb-0004-4000-8000-000000000004', 'aaaaaaaa-0004-4000-8000-000000000004'),
    ('bbbbbbbb-0005-4000-8000-000000000005', 'aaaaaaaa-0005-4000-8000-000000000005'),
    ('bbbbbbbb-0006-4000-8000-000000000006', 'aaaaaaaa-0006-4000-8000-000000000006'),
    ('bbbbbbbb-0007-4000-8000-000000000007', 'aaaaaaaa-0007-4000-8000-000000000007'),
    ('bbbbbbbb-0008-4000-8000-000000000008', 'aaaaaaaa-0008-4000-8000-000000000008')
ON CONFLICT (player_id) DO NOTHING;

-- Fixture ratings
INSERT INTO circuitleagues.rating (player_id, rating_type, rating) VALUES
    ('bbbbbbbb-0001-4000-8000-000000000001', 'fargorate', 450),
    ('bbbbbbbb-0002-4000-8000-000000000002', 'fargorate', 520),
    ('bbbbbbbb-0003-4000-8000-000000000003', 'fargorate', 480),
    ('bbbbbbbb-0004-4000-8000-000000000004', 'fargorate', 390),
    ('bbbbbbbb-0005-4000-8000-000000000005', 'fargorate', 510),
    ('bbbbbbbb-0006-4000-8000-000000000006', 'fargorate', 430),
    ('bbbbbbbb-0007-4000-8000-000000000007', 'fargorate', 470),
    ('bbbbbbbb-0008-4000-8000-000000000008', 'fargorate', 440)
ON CONFLICT (player_id, rating_type) DO NOTHING;

-- Fixture teams: 6 singles (team of 1), 1 doubles (team of 2)
INSERT INTO circuitleagues.team (team_id, name) VALUES
    ('cccccccc-0001-4000-8000-000000000001', 'Fixture Singles 1'),
    ('cccccccc-0002-4000-8000-000000000002', 'Fixture Singles 2'),
    ('cccccccc-0003-4000-8000-000000000003', 'Fixture Singles 3'),
    ('cccccccc-0004-4000-8000-000000000004', 'Fixture Singles 4'),
    ('cccccccc-0005-4000-8000-000000000005', 'Fixture Singles 5'),
    ('cccccccc-0006-4000-8000-000000000006', 'Fixture Singles 6'),
    ('cccccccc-0007-4000-8000-000000000007', 'Fixture Doubles A')
ON CONFLICT (team_id) DO NOTHING;

-- Team members (singles: 1 player per team; doubles: 2 players)
INSERT INTO circuitleagues.team_member (team_id, player_id) VALUES
    ('cccccccc-0001-4000-8000-000000000001', 'bbbbbbbb-0001-4000-8000-000000000001'),
    ('cccccccc-0002-4000-8000-000000000002', 'bbbbbbbb-0002-4000-8000-000000000002'),
    ('cccccccc-0003-4000-8000-000000000003', 'bbbbbbbb-0003-4000-8000-000000000003'),
    ('cccccccc-0004-4000-8000-000000000004', 'bbbbbbbb-0004-4000-8000-000000000004'),
    ('cccccccc-0005-4000-8000-000000000005', 'bbbbbbbb-0005-4000-8000-000000000005'),
    ('cccccccc-0006-4000-8000-000000000006', 'bbbbbbbb-0006-4000-8000-000000000006'),
    ('cccccccc-0007-4000-8000-000000000007', 'bbbbbbbb-0007-4000-8000-000000000007'),
    ('cccccccc-0007-4000-8000-000000000007', 'bbbbbbbb-0008-4000-8000-000000000008')
ON CONFLICT (team_id, player_id) DO NOTHING;

-- Fixture rivalry (active) and match
INSERT INTO circuitleagues.rivalry (rivalry_id, team_a_id, team_b_id, state) VALUES
    ('dddddddd-0001-4000-8000-000000000001', 'cccccccc-0001-4000-8000-000000000001', 'cccccccc-0002-4000-8000-000000000002', 'active')
ON CONFLICT (rivalry_id) DO NOTHING;

INSERT INTO circuitleagues.match (match_id, rivalry_id, team_a_id, team_b_id, rating_type, state, score) VALUES
    ('eeeeeeee-0001-4000-8000-000000000001', 'dddddddd-0001-4000-8000-000000000001', 'cccccccc-0001-4000-8000-000000000001', 'cccccccc-0002-4000-8000-000000000002', 'fargorate', 'completed', 5)
ON CONFLICT (match_id) DO NOTHING;

-- Frozen ratings for the fixture match (team_a=450, team_b=520)
INSERT INTO circuitleagues.match_player_rating (match_id, team_id, player_id, rating) VALUES
    ('eeeeeeee-0001-4000-8000-000000000001', 'cccccccc-0001-4000-8000-000000000001', 'bbbbbbbb-0001-4000-8000-000000000001', 450),
    ('eeeeeeee-0001-4000-8000-000000000001', 'cccccccc-0002-4000-8000-000000000002', 'bbbbbbbb-0002-4000-8000-000000000002', 520)
ON CONFLICT (match_id, team_id, player_id) DO NOTHING;

COMMIT;
