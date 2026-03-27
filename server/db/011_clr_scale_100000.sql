-- 011_clr_scale_100000.sql
-- CLR: convert from 0-800 to 0-100000 internal scale. Display = value/1000 (0-100).
-- Run: psql $DATABASE_URL -f 011_clr_scale_100000.sql

BEGIN;

-- Convert existing clr values (0-800) to new scale (0-100000)
UPDATE circuitleagues.rating
SET rating = rating * 125
WHERE rating_type = 'clr' AND rating < 1000;

COMMIT;
