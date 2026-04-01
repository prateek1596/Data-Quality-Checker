#!/bin/bash
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"

echo "Starting FastAPI backend on :8000..."
(cd "$ROOT/backend" && uvicorn app.main:app --reload --port 8000) &
BACK_PID=$!

echo "Starting Vite frontend on :5173..."
(cd "$ROOT/frontend" && npm run dev) &
FRONT_PID=$!

trap "kill $BACK_PID $FRONT_PID 2>/dev/null" EXIT
wait
