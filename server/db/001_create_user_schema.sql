-- 001_create_user_schema.sql
-- User schema: shared user identity, roles, entitlements, billing (reused across applications).
-- Schema and its tables are co-located for isolation.
--
-- Run: psql $DATABASE_URL -f 001_create_user_schema.sql

BEGIN;

CREATE SCHEMA IF NOT EXISTS "user";

CREATE TABLE IF NOT EXISTS "user".users (
    user_id      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone_number TEXT,
    email        TEXT,
    created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT users_email_or_phone_required CHECK (email IS NOT NULL OR phone_number IS NOT NULL)
);

COMMENT ON TABLE "user".users IS 'User identity; reused across application domains.';
COMMENT ON COLUMN "user".users.user_id IS 'Generated just-in-time upon first use (first insert).';

COMMIT;
