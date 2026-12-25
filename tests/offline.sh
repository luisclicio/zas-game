#!/usr/bin/env bash
# Installing, playing with the server gone, and moving to a new version.
# Runs with the other checks, in run.sh, or alone.
set -uo pipefail
cd "$(dirname "$0")"

port=${PORT:-8125}
site=$(mktemp -d) # a copy, to publish a new version in the middle of the test
cp -r ../src/. "$site"
export AGENT_BROWSER_SESSION=zas-test-offline
trap 'kill $server 2>/dev/null; agent-browser close >/dev/null 2>&1; rm -rf "$site"' EXIT

serve() {
  python3 serve.py "$site" "$port" &
  server=$!
  sleep 1
  if ! kill -0 $server 2>/dev/null; then
    echo "FAIL port $port is taken"
    exit 1
  fi
}

# Runs code in the page and prints what it returns.
in_page() {
  local helpers='const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
    const until = async (condition) => {
      for (let i = 0; i < 60 && !(await condition()); i++) await wait(100);
    };'
  agent-browser eval "(async () => { $helpers $1 })()" 2>&1 | tail -1 | tr -d '"'
}

# name, result, expected
check() {
  if [ "$2" = "$3" ]; then
    echo "ok $1"
  else
    echo "FAIL $1: $2"
  fi
}

# ---------- the list of files in sw.js ----------

worker=$(sed "s/'use strict';//" ../src/sw.js)
kept=$(node -e "
  const self = { addEventListener() {} };
  $worker
  console.log(FILES.map((file) => (file === './' ? 'index.html' : file)).sort().join(' '));
")
existing=$(
  cd ../src
  find . -type f ! -name sw.js ! -name banner.png ! -name '*.txt' | sed 's|^\./||' | LC_ALL=C sort | tr '\n' ' '
)
check 'the offline copy holds every file of the game' "$kept" "${existing% }"

# ---------- the first visit, and installing ----------

serve
agent-browser --headed open "http://127.0.0.1:$port/?pwa" >/dev/null

files_in_cache=$(in_page "
  await navigator.serviceWorker.ready;
  await until(() => caches.has('zas-dev'));
  await wait(500);
  const cache = await caches.open('zas-dev');
  return (await cache.keys()).length;
")
check 'the offline copy is ready' "$files_in_cache" "$(wc -w <<< "$kept")"

agent-browser reload >/dev/null
offers_install=$(in_page "
  await until(() => installPrompt);
  byId('settingsButton').click();
  const isOffered = !byId('installButton').hidden;
  byId('settings').close();
  return isOffered;
")
check 'the browser offers to install, in the settings' "$offers_install" true

hidden_in_match=$(in_page "
  restart('classic');
  pause();
  byId('pauseSettings').click();
  const isHidden = byId('installButton').hidden;
  byId('settings').close();
  byId('pause').close('leave');
  return isHidden;
")
check 'no offer in the middle of a match' "$hidden_in_match" true

# ---------- without a connection ----------

kill $server
wait $server 2>/dev/null
status=$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/")
check 'the server is gone' "$status" 000

agent-browser reload >/dev/null
plays=$(in_page "
  await document.fonts.ready;
  if (!document.fonts.check('600 40px Fredoka')) return 'no font';
  restart('classic');
  await wait(1500);
  return game.phase === 'play' && table.pieces.length > 0;
")
check 'it opens and plays without a connection' "$plays" true

# ---------- a new version ----------

sed -i "s/^const VERSION = 'dev'/const VERSION = 'next'/" "$site/sw.js"
sed -i "s/name: 'Zen'/name: 'Zen 2'/" "$site/js/config.js"
serve

# coming back to the game looks for the new version, which waits for the match to end
in_match=$(in_page "
  restart('classic');
  game.nextWaveAt = Infinity;
  document.dispatchEvent(new Event('visibilitychange'));
  await until(() => isUpdateReady);
  await wait(300);
  return [isUpdateReady, game.phase, MODES.zen.name].join();
")
check 'a new version never interrupts a match' "$in_match" 'true,play,Zen'

in_page "pause(); byId('pause').close('leave');" >/dev/null

for _ in $(seq 20); do
  version=$(in_page 'return MODES.zen.name;')
  [ "$version" = 'Zen 2' ] && break
  sleep 0.3
done
check 'back home, the new version opens by itself' "$version" 'Zen 2'

check 'and replaces the old copy' "$(in_page 'return (await caches.keys()).join();')" zas-next

echo finished
