-- 013_add_distance_willing_to_travel.sql
-- Add max distance (miles) user is willing to travel for matches.
-- Run: python db/run.py

BEGIN;

ALTER TABLE circuitleagues.profile
  ADD COLUMN IF NOT EXISTS distance_willing_to_travel INTEGER;

COMMENT ON COLUMN circuitleagues.profile.distance_willing_to_travel IS 'Max distance in miles willing to travel (e.g. mean distance between zip codes). Used for proximity matching.';

COMMIT;
