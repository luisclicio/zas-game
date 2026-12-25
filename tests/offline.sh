#!/usr/bin/env bash
# Installing, playing with the server gone, and moving to a new version. run.sh runs it with the other checks.
set -uo pipefail
cd "$(dirname "$0")"
port=${PORT:-8124}; port=$((port + 1)); copy=$(mktemp -d); cp -r ../src/. "$copy"
export AGENT_BROWSER_SESSION=fruit-test-offline
serve() { python3 serve.py "$copy" $port & server=$!; sleep 1; kill -0 $server 2>/dev/null || { echo "FAIL port $port is taken"; exit 1; }; }
trap 'kill $server 2>/dev/null; agent-browser close >/dev/null 2>&1; rm -rf "$copy"' EXIT
page() { agent-browser eval "(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); $1 })()" 2>&1 | tail -1 | tr -d '"'; }
check() { if [ "$2" = "$3" ]; then echo "ok $1"; else echo "FAIL $1: $2"; fi; }
opens="await document.fonts.ready; if (!document.fonts.check('600 40px Fredoka')) return 'no font'; restart('classic'); await wait(1500); return phase + ' ' + (items.length > 0)"

kept=$(node -e "const self = { addEventListener() {} }; $(sed "s/'use strict';//" ../src/sw.js); console.log(FILES.map(f => f === './' ? 'index.html' : f).sort().join(' '))")
there=$(cd ../src && find . -type f ! -name sw.js ! -name '*.txt' | sed 's|^\./||' | LC_ALL=C sort | tr '\n' ' ')
check 'the offline copy holds every file of the game' "$kept" "${there% }"

serve
agent-browser --headed open "http://127.0.0.1:$port/?pwa" >/dev/null
check 'the offline copy is ready' "$(page "await navigator.serviceWorker.ready; for (let i = 0; i < 50 && !(await caches.has('zas-dev')); i++) await wait(100); await wait(500); return (await (await caches.open('zas-dev')).keys()).length")" "$(wc -w <<< "$kept")"
agent-browser reload >/dev/null
check 'the browser offers to install, in the settings' "$(page "for (let i = 0; i < 50 && !installPrompt; i++) await wait(100); \$('settingsButton').click(); const r = !\$('installButton').hidden; \$('settings').close(); return r")" true
check 'no offer in the middle of a match' "$(page "restart('classic'); pause(); \$('pauseSettings').click(); const r = \$('installButton').hidden; \$('settings').close(); \$('pause').close('leave'); return r")" true

kill $server; wait $server 2>/dev/null
check 'the server is gone' "$(curl -s -o /dev/null -w '%{http_code}' "http://127.0.0.1:$port/")" 000
agent-browser reload >/dev/null
check 'it opens and plays without a connection' "$(page "$opens")" 'play true'

sed -i "s/^const VERSION = 'dev'/const VERSION = 'next'/" "$copy/sw.js"; sed -i "s/name: 'Zen'/name: 'Zen 2'/" "$copy/js/config.js"
serve
agent-browser reload >/dev/null
check 'a new version replaces the old copy' "$(page "for (let i = 0; i < 60 && (await caches.keys()).join() !== 'zas-next'; i++) await wait(100); return (await caches.keys()).join()")" zas-next
agent-browser reload >/dev/null
check 'the next visit plays the new version' "$(page "return MODES.zen.name")" 'Zen 2'
