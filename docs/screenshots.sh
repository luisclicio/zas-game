#!/usr/bin/env bash
# Retakes the README's pictures from the real game, in visible browsers.
# Needs python3 and agent-browser. Another port: PORT=9000 docs/screenshots.sh
set -euo pipefail
cd "$(dirname "$0")"
port=${PORT:-8126}
python3 ../tests/serve.py ../src "$port" & server=$!
trap 'kill $server 2>/dev/null' EXIT
sleep 1; kill -0 $server 2>/dev/null || { echo "port $port is taken"; exit 1; }

take() {  # name-prefix width height scenes...
  export AGENT_BROWSER_SESSION="zas-shots-$2"
  local prefix=$1 width=$2 height=$3; shift 3
  agent-browser --headed open "http://127.0.0.1:$port/" >/dev/null
  agent-browser set viewport "$width" "$height" 2 >/dev/null
  agent-browser wait 400 >/dev/null
  for scene in "$@"; do
    if [ "$scene" = card ]; then
      agent-browser eval "($(cat screenshots.js))('card')" | tr -d '"' | sed 's/^data:image\/png;base64,//' | base64 -d > screenshots/share-card.png
    else
      agent-browser eval "($(cat screenshots.js))('$scene')" >/dev/null
      agent-browser screenshot "$PWD/screenshots/$prefix$scene.png" >/dev/null
    fi
  done
  agent-browser close >/dev/null
}
take desktop- 1280 800 classic & a=$!
take '' 390 844 home classic bomb timed zen daily record records advanced card & b=$!
wait $a; wait $b
