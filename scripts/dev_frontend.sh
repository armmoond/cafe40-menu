#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
FRONT_DIR="$ROOT_DIR/frontend-react"
PORT="${1:-$(python3 -c 'import random; print(random.randint(40000,60000))')}"

cd "$FRONT_DIR"
export VITE_API_BASE="${VITE_API_BASE:-http://127.0.0.1:8000/api}"

printf 'Starting frontend on http://127.0.0.1:%s\n' "$PORT"
npm run dev -- --host 127.0.0.1 --port "$PORT"
