#!/usr/bin/env python3
"""
Run SQL build scripts against the database.
Uses psycopg2 (no psql required). Loads DATABASE_URL from .env.
"""

import os
import re
import sys
from pathlib import Path

# Add server to path so we can load dotenv
SERVER_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SERVER_DIR))

from dotenv import load_dotenv

load_dotenv(SERVER_DIR / ".env")
load_dotenv()

url = os.environ.get("DATABASE_URL")
if not url:
    print("Error: DATABASE_URL not set. Create server/.env from .env.example", file=sys.stderr)
    sys.exit(1)
if "sslmode=" not in url:
    url = f"{url}?sslmode=require" if "?" not in url else f"{url}&sslmode=require"

import psycopg2

conn = psycopg2.connect(url)
conn.autocommit = True

if len(sys.argv) > 1 and sys.argv[1] == "fixtures":
    scripts = ["003_fixtures_players_teams.sql"]
elif len(sys.argv) > 1 and sys.argv[1] == "reset":
    scripts = ["012_reset_player_team_data.sql"]
else:
    scripts = [
        "001_create_user_schema.sql",
        "002_create_circuitleagues_schema.sql",
        "004_extend_match_schema.sql",
        "005_add_external_opponent.sql",
        "006_add_match_race.sql",
        "007_add_sessions.sql",
        "008_mvp2_onboarding_proposed.sql",
        "009_mvp2_profile.sql",
        "010_profile_league_schedule.sql",
        "011_clr_scale_100000.sql",
        "013_add_distance_willing_to_travel.sql",
        "014_add_profile_picture.sql",
    ]

db_dir = Path(__file__).parent
for name in scripts:
    path = db_dir / name
    if not path.exists():
        print(f"Skip (not found): {name}")
        continue
    print(f"Executing {name}...")
    body = path.read_text()
    # Remove psql \set lines
    body = re.sub(r"^\\set\s+.*$", "", body, flags=re.MULTILINE)
    try:
        with conn.cursor() as cur:
            cur.execute(body)
    except Exception as e:
        print(f"  Error: {e}", file=sys.stderr)
        conn.close()
        sys.exit(1)
print("Done.")
conn.close()
