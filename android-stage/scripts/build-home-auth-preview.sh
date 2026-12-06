#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/../.."
output_dir="${1:?Provide a new output directory}"
profile_backend="${2:-isolated}"
home_navigation="${3:-original}"
home_header="${4:-original}"
auth_entry="${5:-legacy}"
case "$profile_backend" in
  isolated|regular) ;;
  *) exit 2 ;;
esac
case "$home_navigation" in
  original|cleanup-v1) ;;
  *) exit 2 ;;
esac
case "$home_header" in
  original) ;;
  v3|v4|v41) [[ "$home_navigation" == cleanup-v1 ]] || exit 2 ;;
  *) exit 2 ;;
esac
case "$auth_entry" in
  legacy) ;;
  v2) [[ "$home_header" == v41 ]] || exit 2 ;;
  *) exit 2 ;;
esac
mkdir "$output_dir"
cp -a android-stage/www/. "$output_dir/"
python3 android-stage/scripts/integrate-home-v25.py "$output_dir"
python3 android-stage/scripts/integrate-war-room-live-v28.py "$output_dir"
python3 android-stage/scripts/integrate-outpost-exports.py "$output_dir"
python3 android-stage/scripts/integrate-war-academy.py "$output_dir" --transfer-only
cp android-stage/scripts/phx-home-name-autofit.js "$output_dir/"
python3 - "$output_dir" "$profile_backend" <<'PY'
from pathlib import Path
import sys

root = Path(sys.argv[1])
index = root / 'index.html'
html = index.read_bytes()
assert html.count(b'</body>') == 1
html = html.replace(b'</body>', b'<script src="./phx-home-name-autofit.js"></script></body>')
if sys.argv[2] == 'regular':
    # For local testing and later review. Never used by the isolated Pages workflow.
    anchor = b'<script src="./phx-war-room-live.js" defer>'
    assert html.count(anchor) == 1
    html = html.replace(anchor, b'<script src="./phx-war-room-live.js" data-phx-auth="regular" defer>')
index.write_bytes(html)
PY
if [[ "$home_navigation" == cleanup-v1 ]]; then
  python3 android-stage/scripts/integrate-home-cleanup-v1.py "$output_dir"
fi
if [[ "$home_header" == v3 || "$home_header" == v4 || "$home_header" == v41 ]]; then
  python3 android-stage/scripts/integrate-home-header-v3.py "$output_dir"
fi
if [[ "$home_header" == v4 || "$home_header" == v41 ]]; then
  python3 android-stage/scripts/integrate-home-v4.py "$output_dir"
fi
if [[ "$home_header" == v41 ]]; then
  python3 android-stage/scripts/integrate-home-v41.py "$output_dir"
fi

if [[ "$auth_entry" == v2 ]]; then
  python3 android-stage/scripts/integrate-auth-v2.py "$output_dir"
fi
