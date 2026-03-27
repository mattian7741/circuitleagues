-- 008_mvp2_onboarding_proposed.sql
-- MVP2: Player onboarding (ratings), CLR, proposed match state.
-- Run: psql $DATABASE_URL -f 008_mvp2_onboarding_proposed.sql

BEGIN;

-- Add CLR to rating types (domain-agnostic; discipline-specific later)
-- IF NOT EXISTS: safe to re-run migration (PG 9.1+)
ALTER TYPE circuitleagues.rating_type ADD VALUE IF NOT EXISTS 'clr';

-- Player onboarding: track completion
ALTER TABLE circuitleagues.player
  ADD COLUMN IF NOT EXISTS onboarding_complete BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN circuitleagues.player.onboarding_complete IS 'True after user completes ratings wizard (APA8, APA9, Fargo, etc.).';

-- Proposed match state for MVP2 schedule
ALTER TYPE circuitleagues.match_state ADD VALUE IF NOT EXISTS 'proposed';

COMMIT;
