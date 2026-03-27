-- 010_profile_league_schedule.sql
-- League-aware profile: schedule_slots (weekday+time whitelist/blacklist).
-- league_info column kept but structure is now league-affiliation based (app layer).
-- Run: psql $DATABASE_URL -f 010_profile_league_schedule.sql

BEGIN;

-- Schedule: weekday + time slots (whitelist = available, blacklist = unavailable)
-- Structure: { whitelist: [{weekdays:[1,3,5], start:"18:00", end:"21:00"}], blacklist: [...] }
ALTER TABLE circuitleagues.profile
  ADD COLUMN IF NOT EXISTS schedule_slots JSONB DEFAULT '{"whitelist":[],"blacklist":[]}';

COMMENT ON COLUMN circuitleagues.profile.schedule_slots IS 'Weekday+time availability: whitelist (when available) and blacklist (when not). weekdays: 0=Sun..6=Sat. start/end as HH:MM.';

COMMIT;
