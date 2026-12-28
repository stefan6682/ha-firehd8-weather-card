#!/bin/sh
# Runs tests.html in a browser without a window and prints the result. Fails if one test fails.
# Usage: sh test/run.sh          starts its own server (needs python3)
#        sh test/run.sh <url>    uses a running server, <url> is the address of tests.html
cd "$(dirname "$0")/.." || exit 1
for browser in google-chrome chromium chromium-browser "/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" ""; do
  [ -n "$browser" ] && command -v "$browser" >/dev/null 2>&1 && break
done
[ -n "$browser" ] || { echo "No Chrome, Chromium or Edge found"; exit 1; }
url=$1
profile=$(mktemp -d) || exit 1
if [ -z "$url" ]; then
  python3 -m http.server 8123 --bind 127.0.0.1 >/dev/null 2>&1 &
  server=$!
  trap 'kill "$server"' EXIT
  url=http://127.0.0.1:8123/test/tests.html
  for i in 1 2 3 4 5 6 7 8 9 10; do curl -sf -o /dev/null "$url" && break; sleep 1; done
fi
page=$(timeout 240 "$browser" --headless=new --no-sandbox --disable-gpu --user-data-dir="$profile" --window-size=1400,1000 \
  --virtual-time-budget=300000 --dump-dom "$url" 2>/dev/null)
printf '%s\n' "$page" | sed -n '/<pre id="result">/,/<\/pre>/p' | sed 's/<[^>]*>//g; s/&lt;/</g; s/&gt;/>/g; s/&amp;/\&/g'
# On GitHub, the names of the failed tests also stand in the summary of the run
[ -z "$GITHUB_ACTIONS" ] || printf '%s\n' "$page" | sed -n '/<pre id="result">/,/<\/pre>/p' | sed 's/<[^>]*>//g; s/&lt;/</g; s/&gt;/>/g; s/&amp;/\&/g' | grep -A1 '^FAIL' | head -20 | sed 's/^/::error::/'
title=$(printf '%s\n' "$page" | sed -n 's/.*<h1 id="title"[^>]*>\([^<]*\)<.*/\1/p')
echo
echo "${title:-FAILED: the test page did not open}"
case $title in PASSED*) exit 0 ;; *) exit 1 ;; esac
