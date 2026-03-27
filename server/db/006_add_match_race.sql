-- 006_add_match_race.sql
-- Add race per player for match fidelity (DM-01).
--
-- Run: python db/run.py

BEGIN;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='circuitleagues' AND table_name='match' AND column_name='race_a') THEN
    ALTER TABLE circuitleagues.match ADD COLUMN race_a INTEGER;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='circuitleagues' AND table_name='match' AND column_name='race_b') THEN
    ALTER TABLE circuitleagues.match ADD COLUMN race_b INTEGER;
  END IF;
END $$;

COMMENT ON COLUMN circuitleagues.match.race_a IS 'Racks to win for team A (handicap).';
COMMENT ON COLUMN circuitleagues.match.race_b IS 'Racks to win for team B (handicap).';

COMMIT;
