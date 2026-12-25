# Zás's commands. `just` lists them.

default:
    @just --list --unsorted

# Serves the game on this computer and its network, and prints the addresses.
play port="8123":
    @echo "This computer: http://localhost:{{ port }}"
    @echo "Same network:  http://$(python3 tests/local_address.py):{{ port }}"
    @python3 -m http.server {{ port }} --directory src

# Installs the tools that format and check the code (the game needs none).
setup:
    npm ci

# Every test: the game at three screen sizes, installing and playing offline.
test:
    tests/run.sh

# Only installing, playing offline and updating.
test-offline:
    tests/offline.sh

# Formats the code: JavaScript, CSS, HTML and Python.
format:
    npm run --silent format
    uvx ruff format

# Checks the code without changing it.
lint:
    npm run --silent lint
    uvx ruff format --check

# Retakes the README's pictures from the real game.
screenshots:
    docs/screenshots.sh

# Redraws the app's icons from src/icon.svg.
icons:
    docs/icons.sh

# Redraws the banner that shared links show.
banner:
    docs/banner.sh

# Rebuilds the mockups (needs the design tool, see .ui-studio/README.md).
mockups:
    .ui-studio/build.sh

# Writes the mockups' fruit and colours to the game, in src/js/art.js.
art:
    python3 .ui-studio/export_art.py
