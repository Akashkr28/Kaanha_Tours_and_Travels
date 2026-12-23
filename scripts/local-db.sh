#!/usr/bin/env bash
# Local development database (Postgres on localhost:5499), kept in ~/.kaanha-postgres.
# Separate from the real Neon database. Usage: npm run db:local -- start|stop|status
#   start   creates the database the first time, then starts it and applies migrations
#   stop    stops it (your data stays)
#   status  shows whether it is running
set -euo pipefail

DIR="${KAANHA_PG_DIR:-$HOME/.kaanha-postgres}"
PORT=5499
DB=kaanha_billing
USER_NAME=kaanha

# Use Postgres from PATH, else the EDB installer's or Homebrew's location
BIN="$(dirname "$(command -v pg_ctl 2>/dev/null || true)")"
for candidate in /Library/PostgreSQL/*/bin /opt/homebrew/opt/postgresql@*/bin /usr/local/opt/postgresql@*/bin; do
  [[ -x "$BIN/pg_ctl" ]] && break
  BIN="$candidate"
done
[[ -x "$BIN/pg_ctl" ]] || { echo "PostgreSQL not found. Install it from postgresql.org or Homebrew." >&2; exit 1; }

cmd="${1:-status}"
case "$cmd" in
  start)
    if [[ ! -f "$DIR/data/PG_VERSION" ]]; then
      echo "Creating local database in $DIR ..."
      mkdir -p "$DIR"
      # trust = no password, and it only listens on this Mac (localhost)
      "$BIN/initdb" -D "$DIR/data" -U "$USER_NAME" --auth=trust -E UTF8 --locale=C >/dev/null
      NEW=1
    fi
    if "$BIN/pg_ctl" -D "$DIR/data" status >/dev/null 2>&1; then
      echo "Local database already running on port $PORT."
    else
      "$BIN/pg_ctl" -D "$DIR/data" -l "$DIR/server.log" -w \
        -o "-p $PORT -c listen_addresses=localhost -k $DIR" start >/dev/null
      echo "Local database started on port $PORT."
    fi
    if [[ "${NEW:-0}" == 1 ]]; then
      "$BIN/createdb" -h localhost -p "$PORT" -U "$USER_NAME" "$DB"
    fi
    npx prisma migrate deploy >/dev/null && echo "Migrations up to date."
    ;;
  stop)
    "$BIN/pg_ctl" -D "$DIR/data" stop -m fast >/dev/null && echo "Local database stopped."
    ;;
  status)
    "$BIN/pg_ctl" -D "$DIR/data" status >/dev/null 2>&1 \
      && echo "Local database running on port $PORT." \
      || echo "Local database is not running. Start it with: npm run db:local -- start"
    ;;
  *)
    echo "Usage: npm run db:local -- start|stop|status" >&2; exit 1 ;;
esac
