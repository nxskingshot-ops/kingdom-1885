#!/usr/bin/env bash
set -euo pipefail
mkdir -p staging/kvk-operations-v2/public
cp preview/phalanx-kingdom-scout-report-v2-20261129.html staging/kvk-operations-v2/public/index.html
cp preview/phx-kvk-operations-v2*.mjs staging/kvk-operations-v2/public/
