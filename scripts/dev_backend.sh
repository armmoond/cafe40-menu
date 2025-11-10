#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${1:-$(python3 -c 'import random; print(random.randint(30000,50000))')}"

cd "$ROOT_DIR"
source .venv/bin/activate

printf 'Starting backend on http://127.0.0.1:%s\n' "$PORT"
python manage.py runserver 127.0.0.1:"$PORT"
