#!/usr/bin/env bash
# Redraws src/banner.png, which links to the game show when shared.
# Needs python3 and agent-browser. Another port: PORT=9000 docs/banner.sh
set -euo pipefail
cd "$(dirname "$0")"

port=${PORT:-8127}
draw_code=$(sed 's/^};$/}/' banner.js)
export AGENT_BROWSER_SESSION=zas-banner

python3 ../tests/serve.py ../src "$port" &
server=$!
trap 'kill $server 2>/dev/null; agent-browser close >/dev/null 2>&1' EXIT

sleep 1
if ! kill -0 $server 2>/dev/null; then
  echo "port $port is taken"
  exit 1
fi

agent-browser --headed open "http://127.0.0.1:$port/" >/dev/null
agent-browser eval "($draw_code)()" | tr -d '"' | sed 's/^data:image\/png;base64,//' |
  base64 -d > ../src/banner.png
