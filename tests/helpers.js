// Shared by the suites. run.sh puts this file, a suite and `report()` inside one function, and runs
// it in the page, where the game's own functions and state are at hand.

const lines = [];

function check(name, condition, details) {
  lines.push(condition ? `ok   ${name}` : `FAIL ${name} ${JSON.stringify(details)}`);
}

/** A line with a measure, for people to read. */
function note(text) {
  lines.push(text);
}

function report() {
  return [`${innerWidth}x${innerHeight}`, ...lines].join('\n');
}

// ---------- time ----------

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Waits for a condition, and tells how long it took. */
async function waitUntil(condition, timeoutMs) {
  const start = performance.now();

  while (!condition() && performance.now() - start < timeoutMs) {
    await wait(15);
  }

  return Math.round(performance.now() - start);
}

/** Shorter than the browser's minimum for setTimeout, for a finger that moves fast. */
async function waitBriefly(ms) {
  const start = performance.now();

  while (performance.now() - start < ms) {
    await new Promise((resolve) => {
      const channel = new MessageChannel();

      channel.port1.onmessage = resolve;
      channel.port2.postMessage(0);
    });
  }
}

// ---------- the player's hand ----------

const middleY = innerHeight * 0.6;

function touch(type, x, y, changes = {}) {
  const event = new PointerEvent(type, {
    pointerId: 7,
    pointerType: 'touch',
    clientX: x,
    clientY: y,
    bubbles: true,
    ...changes,
  });

  canvas.dispatchEvent(event);
}

async function swipe(from, to, steps = 20) {
  touch('pointerdown', from.x, from.y);

  for (let step = 1; step <= steps; step++) {
    const along = step / steps;

    touch('pointermove', from.x + (to.x - from.x) * along, from.y + (to.y - from.y) * along);
    await waitBriefly(4);
  }

  touch('pointerup', to.x, to.y);
}

const swipeAcross = (y = middleY) => swipe({ x: 10, y }, { x: innerWidth - 10, y });

const click = (selector) => document.querySelector(selector).click();
const textOf = (id) => byId(id).textContent;
const savedStore = () => JSON.parse(localStorage.getItem(STORAGE_KEY));

// ---------- the table ----------

/** Starts a match with an empty table, where nothing is thrown. */
function startQuietMatch(mode) {
  restart(mode);
  game.nextWaveAt = Infinity;
}

/** A piece that floats where it is put, unless told otherwise. */
function putPiece(kind, x, y, changes = {}) {
  table.pieces.push({
    kind,
    x,
    y,
    vx: 0,
    vy: 0,
    gravity: 0,
    radius: PIECE_RADIUS[kind] * table.scale,
    rotation: 0,
    spin: 0,
    still: true,
    ...changes,
  });
}

function putThreeFruits() {
  ['orange', 'lime', 'cashew'].forEach((kind, index) => {
    putPiece(kind, (table.width * (index + 1)) / 4, middleY);
  });
}

/** A fruit about to leave the table by the bottom. */
function dropFruit() {
  const y = table.height + PIECE_RADIUS.orange * table.scale + 5;

  putPiece('orange', table.width / 2, y, { still: false, vy: 50 });
}

// ---------- a simulated match ----------

/**
 * Plays without drawing, much faster than real time, for a player who slices every fruit at the top
 * of its arc. Counts what was thrown.
 */
function simulateMatch(isOver) {
  const seen = new Set();
  const totals = { fruits: 0, bombs: 0, most: 0, frames: 0, inAir: 0 };

  while (!isOver() && totals.frames < 400000) {
    step(1 / 60, 1e12);
    totals.frames++;
    totals.most = Math.max(totals.most, table.pieces.length);
    totals.inAir += table.pieces.length;

    for (const piece of table.pieces) {
      if (seen.has(piece)) {
        continue;
      }

      seen.add(piece);

      if (piece.kind === 'bomb') {
        totals.bombs++;
      } else {
        totals.fruits++;
      }
    }

    table.pieces = table.pieces.filter((piece) => piece.kind === 'bomb' || piece.vy <= -20);
  }

  return totals;
}
