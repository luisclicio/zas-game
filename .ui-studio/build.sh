#!/usr/bin/env bash
# Rebuilds the design file and previews/ from this folder's Python.
# Needs python3 and the design tool's executable (for FigCraft: `figcraft` on the PATH, or FIGCRAFT).
# The fonts come from fonts/, through a fontconfig file made here: nothing is installed on the system.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p build
cat > build/fonts.conf <<CONF
<?xml version="1.0"?><!DOCTYPE fontconfig SYSTEM "fonts.dtd">
<fontconfig><include ignore_missing="yes">/etc/fonts/fonts.conf</include><dir>$PWD/fonts</dir></fontconfig>
CONF
export FONTCONFIG_FILE="$PWD/build/fonts.conf"
python3 engine/build.py "$@"
