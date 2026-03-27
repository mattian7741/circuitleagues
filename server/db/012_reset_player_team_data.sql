-- 012_reset_player_team_data.sql
-- Clear all player and team data for a green-field start.
-- Keeps user.users (real accounts). Clears sessions so users re-auth.
-- Run: psql $DATABASE_URL -f 012_reset_player_team_data.sql

BEGIN;

-- Order matters: delete children before parents (respect FK)

-- Match-related
DELETE FROM circuitleagues.match_player_rating;
DELETE FROM circuitleagues.match;

-- Rivalries
DELETE FROM circuitleagues.rivalry;

-- Profile (references player)
DELETE FROM circuitleagues.profile;

-- Ratings (references player)
DELETE FROM circuitleagues.rating;

-- Team membership (references team and player)
DELETE FROM circuitleagues.team_member;

-- Teams and players
DELETE FROM circuitleagues.team;
DELETE FROM circuitleagues.player;

-- Sessions (stale team_id/player_id would break; clear so users re-auth)
DELETE FROM "user".sessions;

COMMIT;
