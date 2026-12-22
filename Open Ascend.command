#!/bin/zsh
set -e
cd "${0:A:h}/dashboard"
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
url="http://127.0.0.1:4317"
if curl -fsS --max-time 2 "$url" 2>/dev/null | grep -q "Ascend · Codeforces training"; then
  open "$url"
  exit 0
fi
if [[ ! -d node_modules ]]; then npm ci; fi
if [[ ! -f dist/index.html ]]; then npm run build; fi
echo "Keep this window open while using Ascend. Press Control-C to stop."
node server/main.mjs &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
for attempt in {1..50}; do
  if curl -fsS --max-time 1 "$url" 2>/dev/null | grep -q "Ascend · Codeforces training"; then
    open "$url"
    break
  fi
  sleep 0.2
done
wait "$server"
