#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FRONTEND_PORT="${FRONTEND_PORT:-5500}"
BACKEND_PORT="${BACKEND_PORT:-8000}"
backend_pid=""
frontend_pid=""
cleanup() {
  [[ -n "$backend_pid" ]] && kill "$backend_pid" 2>/dev/null || true
  [[ -n "$frontend_pid" ]] && kill "$frontend_pid" 2>/dev/null || true
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
(
  cd "$ROOT_DIR/backend"
  export HOST="${HOST:-127.0.0.1}" PORT="$BACKEND_PORT"
  exec node server.js
) &
backend_pid=$!
(
  cd "$ROOT_DIR/frontend"
  exec python3 -m http.server "$FRONTEND_PORT" --bind 127.0.0.1
) &
frontend_pid=$!
echo "Frontend: http://127.0.0.1:$FRONTEND_PORT/?backendPort=$BACKEND_PORT"
echo "Backend: http://127.0.0.1:$BACKEND_PORT"
while kill -0 "$backend_pid" 2>/dev/null && kill -0 "$frontend_pid" 2>/dev/null; do
  sleep 1
done
echo "A service exited. Check the output above for details." >&2
exit 1
