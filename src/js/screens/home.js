'use strict';
// The home: one fruit for each mode, and the player slices the one to play.

const LARGEST_FRUIT = 108; // radius, in px
const LARGEST_SMALL_FRUIT = 58;

function goHome() {
  clearTable();
  game.phase = 'home';
  game.paused = false;
  const isFirstVisit = store.played === 0;

  showScreen(isFirstVisit ? 'first' : 'home');
  fillHomeNotes();
  placeHomeFruits();
}

/** The line under each mode's name. */
function fillHomeNotes() {
  const { best, daily } = store;
  const recordOr = (score, text) => (score ? `Recorde ${formatNumber(score)}` : text);
  const playedToday = daily.day === today();

  byId('classicNote').textContent = recordOr(best.classic, 'Três vidas');
  byId('timedNote').textContent = recordOr(best.timed, '60 segundos');

  byId('dailyNote').textContent = playedToday
    ? `Hoje: ${formatNumber(daily.best)}`
    : formatDay(today());
}

/** The fruit is painted on the canvas, where the page left an empty spot for it. */
function placeHomeFruits() {
  const spots = [...document.querySelectorAll(`#${currentScreen} .spot`)];
  let classicRadius = LARGEST_FRUIT;

  table.pieces = spots.map((spot) => {
    const { mode } = spot.dataset;
    const { left, top, width, height } = spot.getBoundingClientRect();

    // Classic comes first, and stays the largest
    const isClassic = mode === 'classic';
    const largest = isClassic ? LARGEST_FRUIT : Math.min(LARGEST_SMALL_FRUIT, classicRadius * 0.75);
    const radius = clamp(Math.min(width, height) / 2 - 12, 20, largest);

    if (isClassic) {
      classicRadius = radius;
    }

    return {
      kind: MODES[mode].fruit,
      mode,
      x: left + width / 2,
      y: top + height / 2,
      vx: 0,
      vy: 0,
      gravity: 900,
      radius,
      rotation: -0.2,
      spin: 0,
      still: true,
    };
  });
}

// The names under the fruit are buttons too, for the keyboard and for screen readers.
for (const mode of Object.keys(MODES)) {
  byId(mode).addEventListener('click', () => restart(mode));
}
