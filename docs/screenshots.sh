#!/usr/bin/env bash
# Retakes the README's pictures from the real game, in visible browsers.
# Needs python3 and agent-browser. Another port: PORT=9000 docs/screenshots.sh
set -euo pipefail
cd "$(dirname "$0")"

port=${PORT:-8126}
scene_code=$(sed 's/^};$/}/' screenshots.js)

python3 ../tests/serve.py ../src "$port" &
server=$!
trap 'kill $server 2>/dev/null' EXIT

sleep 1
if ! kill -0 $server 2>/dev/null; then
  echo "port $port is taken"
  exit 1
fi

open_game() {  # width height
  export AGENT_BROWSER_SESSION="zas-shots-$1"
  agent-browser --headed open "http://127.0.0.1:$port/" >/dev/null
  agent-browser set viewport "$1" "$2" 2 >/dev/null
  agent-browser wait 400 >/dev/null
}

take() {  # scene file
  agent-browser eval "($scene_code)('$1')" >/dev/null
  agent-browser screenshot "$PWD/screenshots/$2.png" >/dev/null
}

take_computer() {
  open_game 1280 800
  take classic desktop-classic
  agent-browser close >/dev/null
}

take_phone() {
  open_game 390 844
  for scene in home classic bomb timed zen daily record records about advanced; do
    take $scene $scene
  done

  # the picture to share is not a screen: the game makes it
  agent-browser eval "($scene_code)('card')" | tr -d '"' | sed 's/^data:image\/png;base64,//' |
    base64 -d > screenshots/share-card.png
  agent-browser close >/dev/null
}

take_computer &
computer=$!
take_phone &
phone=$!
wait $computer
wait $phone
