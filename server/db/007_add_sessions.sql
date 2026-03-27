-- 007_add_sessions.sql
-- Persist auth sessions so they survive server restarts.
-- Depends: 001_create_user_schema.sql
--
-- Run: psql $DATABASE_URL -f 007_add_sessions.sql

BEGIN;

CREATE TABLE IF NOT EXISTS "user".sessions (
    session_id  TEXT PRIMARY KEY,
    identifier  TEXT NOT NULL,
    user_id     UUID,
    player_id   UUID,
    team_id     UUID,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS sessions_created_at_idx ON "user".sessions(created_at);

COMMENT ON TABLE "user".sessions IS 'Auth sessions; persisted so tokens survive server restarts.';

COMMIT;
