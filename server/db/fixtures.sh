#!/usr/bin/env bash
set -e
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVER_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$SERVER_DIR/.env"
if [ -f "$ENV_FILE" ]; then set -a; source "$ENV_FILE"; set +a; fi
if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL not set. Create server/.env from .env.example"
  exit 1
fi
psql "$DATABASE_URL" -f "$SCRIPT_DIR/003_fixtures_players_teams.sql"
