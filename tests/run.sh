#!/usr/bin/env bash
# Plays the game in visible browsers, at three sizes at once, and prints what fails.
# Needs python3, node and agent-browser. Another port: PORT=9000 tests/run.sh
set -uo pipefail
cd "$(dirname "$0")"

port=${PORT:-8124}
sizes=("390 844" "1280 800" "844 390")
suites=(classic settings modes navigation)
results=$(mktemp -d)

python3 serve.py ../src "$port" &
server=$!
trap 'kill $server 2>/dev/null; rm -rf "$results"' EXIT

sleep 1
if ! kill -0 $server 2>/dev/null; then
  echo "port $port is taken"
  exit 1
fi

# Runs one suite inside the page.
run_suite() {
  local code
  code="(async () => { $(cat helpers.js "$1.js")
    return report(); })()"
  agent-browser eval "$code" 2>&1 | sed 's/\\n/\n/g; s/^"//; s/"$//'
  echo
}

# Runs every suite at one size: width height
run_size() {
  export AGENT_BROWSER_SESSION="zas-test-$1"
  agent-browser --headed open "http://127.0.0.1:$port/" >/dev/null
  agent-browser set viewport "$1" "$2" >/dev/null

  for suite in "${suites[@]}"; do
    agent-browser reload >/dev/null
    agent-browser wait 400 >/dev/null
    run_suite "$suite"
  done

  agent-browser errors | sed '/^$/d; s/^/PAGE ERROR /'
  agent-browser close >/dev/null
}

jobs=()
for size in "${sizes[@]}"; do
  run_size $size > "$results/${size% *}" 2>&1 &
  jobs+=($!)
done
PORT=$((port + 1)) ./offline.sh > "$results/offline" 2>&1 &
jobs+=($!)
wait "${jobs[@]}"

failed=0
fail() {
  echo "$1"
  failed=1
}

for size in "${sizes[@]}"; do
  file="$results/${size% *}"
  name=${size/ /x}
  echo "$name: $(grep -c '^ok ' "$file") checks passed"

  problems=$(grep -E '^FAIL|PAGE ERROR|[Ee]rror:' "$file")
  [ -z "$problems" ] || fail "$problems"

  # each suite that reaches its end prints the size
  finished=$(grep -cx "$name" "$file")
  [ "$finished" = ${#suites[@]} ] || fail "only $finished of ${#suites[@]} suites finished"
done

echo "offline: $(grep -c '^ok ' "$results/offline") checks passed"
problems=$(grep -v '^ok ' "$results/offline" | grep FAIL)
[ -z "$problems" ] || fail "$problems"
grep -qx 'finished' "$results/offline" || fail "the offline checks did not finish"

fingerprints=$(cat "$results"/* | grep '^daily fingerprint' | sort -u)
if [ "$(wc -l <<< "$fingerprints")" = 1 ]; then
  echo "daily challenge: same sequence at every size (${fingerprints##* })"
else
  fail "FAIL the daily challenge differs between sizes"
fi

exit $failed
