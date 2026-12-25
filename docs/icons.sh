#!/usr/bin/env bash
# Redraws the installed app's icons from src/icon.svg. Needs rsvg-convert.
set -euo pipefail
cd "$(dirname "$0")/../src"
full=$(sed 's/ rx="14"//' icon.svg)          # to the edges: the system cuts its own shape
rsvg-convert -w 192 icon.svg -o icons/192.png
rsvg-convert -w 512 icon.svg -o icons/512.png
rsvg-convert -w 512 <(echo "$full") -o icons/maskable.png
rsvg-convert -w 180 <(echo "$full") -o icons/apple.png
