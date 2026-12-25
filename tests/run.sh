#!/usr/bin/env bash
# Plays the game in visible browsers, at three sizes at once, and prints what fails.
# Needs python3, node and agent-browser. Another port: PORT=9000 tests/run.sh
set -uo pipefail
cd "$(dirname "$0")"
port=${PORT:-8124}; out=$(mktemp -d); sizes=("390 844" "1280 800" "844 390")
python3 serve.py ../src "$port" & server=$!
trap 'kill $server 2>/dev/null; rm -rf "$out"' EXIT
sleep 1; kill -0 $server 2>/dev/null || { echo "port $port is taken"; exit 1; }

try() {  # width height
  export AGENT_BROWSER_SESSION="fruit-test-$1"
  agent-browser --headed open "http://127.0.0.1:$port/" >/dev/null
  agent-browser set viewport "$1" "$2" >/dev/null
  for suite in classic settings modes; do
    agent-browser reload >/dev/null; agent-browser wait 400 >/dev/null
    echo "# $suite"; agent-browser eval "$(cat $suite.js)" 2>&1 | sed 's/\\n/\n/g; s/^"//; s/"$//'; echo "# end"
  done
  agent-browser errors | sed '/^$/d; s/^/PAGE ERROR /'
  agent-browser close >/dev/null
}
for size in "${sizes[@]}"; do try $size > "$out/${size% *}" 2>&1 & jobs+=($!); done
PORT=$port ./offline.sh > "$out/offline" 2>&1 & jobs+=($!)
wait "${jobs[@]}"

bad=0
for size in "${sizes[@]}"; do
  file="$out/${size% *}"; passed=$(grep -c '^ok ' "$file"); ran=$(grep -cx "${size/ /x}" "$file")
  problems=$(grep -E '^FAIL|PAGE ERROR|[Ee]valuation error' "$file")
  [ "$ran" = 3 ] || problems+=$'\n'"only $ran of 3 suites finished"
  echo "${size/ /x}: $passed checks passed"
  if [ -n "$problems" ]; then echo "$problems"; bad=1; fi
done
echo "offline: $(grep -c '^ok ' "$out/offline") of 8 checks passed"
if grep -v '^ok ' "$out/offline" | grep -q FAIL || [ "$(grep -c '^ok ' "$out/offline")" != 8 ]; then grep -v '^ok ' "$out/offline"; bad=1; fi
prints=$(cat "$out"/* | grep '^daily fingerprint' | sort -u | wc -l)
if [ "$prints" = 1 ]; then echo "daily challenge: same sequence at every size"; else echo "FAIL daily challenge differs between sizes"; bad=1; fi
exit $bad
