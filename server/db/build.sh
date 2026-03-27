#!/usr/bin/env bash
# build.sh
# Runs all SQL build scripts in order against the database.
# Requires DATABASE_URL in environment or .env.
#
# Usage:
#   ./build.sh
#   or: DATABASE_URL="postgresql://..." ./build.sh
#
# Load .env from server/ if run from project root or server/
set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SERVER_DIR="$(dirname "$SCRIPT_DIR")"
ENV_FILE="$SERVER_DIR/.env"

if [ -f "$ENV_FILE" ]; then
  set -a
  source "$ENV_FILE"
  set +a
fi

if [ -z "$DATABASE_URL" ]; then
  echo "Error: DATABASE_URL is not set. Set it in .env or pass it to this script."
  exit 1
fi

echo "Running db build scripts against database..."
for f in 001_create_user_schema.sql 002_create_circuitleagues_schema.sql; do
  echo "  executing $f"
  psql "$DATABASE_URL" -f "$SCRIPT_DIR/$f"
done
echo "Done."
