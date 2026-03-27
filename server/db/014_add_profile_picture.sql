-- 014_add_profile_picture.sql
-- Add profile picture URL for avatar display.
-- Run: python db/run.py

BEGIN;

ALTER TABLE circuitleagues.profile
  ADD COLUMN IF NOT EXISTS profile_picture_url TEXT;

COMMENT ON COLUMN circuitleagues.profile.profile_picture_url IS 'URL or path to profile picture (e.g. /api/uploads/xxx.jpg).';

COMMIT;
