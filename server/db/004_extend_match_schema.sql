-- 004_extend_match_schema.sql
-- Allow matches without rivalry: historical/friendly matches (Iteration 2).
-- Matches from active rivalry have rivalry_id set; standalone submissions have rivalry_id NULL.
--
-- Run: python db/run.py (includes this script)

BEGIN;

ALTER TABLE circuitleagues.match
  ALTER COLUMN rivalry_id DROP NOT NULL;

COMMENT ON COLUMN circuitleagues.match.rivalry_id IS 'Optional: set when match created from active rivalry; NULL for historical/friendly submissions.';

COMMIT;
