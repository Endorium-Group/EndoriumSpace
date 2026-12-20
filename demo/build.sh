#!/usr/bin/env bash
# Builds the interactive demo from the EndoriumFort Enterprise frontend sources
# (private repository; only frontend/ is needed).
#
#   demo/build.sh <EndoriumFort checkout> <output dir> [base path]
#
# Example (local):
#   git clone --depth 1 --branch v2.0.0 https://github.com/Endorium-Group/EndoriumFort-EE /tmp/ee
#   demo/build.sh /tmp/ee ./_site/demo /demo/
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
SRC="$(cd "$1" && pwd)"
OUT="$(mkdir -p "$2" && cd "$2" && pwd)"
BASE="${3:-/demo/}"

cp "$HERE/vite.config.demo.mjs" "$SRC/frontend/vite.config.demo.mjs"
cd "$SRC/frontend"
[ -d src/pro ] || echo "warning: no src/pro in $SRC — building the Community UI" >&2
[ -d node_modules ] || npm ci --no-audit --no-fund
# The version the demo bastion reports: the checkout's VERSION file.
VERSION="$(tr -d '[:space:]' < "$SRC/VERSION" 2>/dev/null || true)"
DEMO_VERSION="$VERSION" DEMO_BASE="$BASE" DEMO_SHIM="$HERE/src/shim.js" DEMO_OUT="$OUT" \
  npx vite build --config vite.config.demo.mjs
echo "Demo ${VERSION:-(version unknown)} built in $OUT (base $BASE)"
