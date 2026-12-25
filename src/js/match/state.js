'use strict';
// The state of the game, which every other file reads.

const game = {
  /**
   * home, records, about, play and over are what they say.
   * tear: a bomb stopped the match. ending: decided, while the last fruit falls.
   */
  phase: 'home',
  paused: false,
  clock: 0, // ms of play; it stops with the pause and with the tear

  mode: 'classic',
  day: '', // the date the match began
  startedAt: 0, // on the game's clock, as every "At" and "Until" below
  ruleUntil: 0,
  endingAt: 0,

  score: 0,
  lives: LIVES,
  fruits: 0,
  comboBonus: 0, // the points that came from combos
  bestCombo: 0,

  wave: 0,
  nextWaveAt: 0,
  launches: [], // pieces of the current wave still to be thrown

  // these two are in real time (performance.now), since they show while the clock is stopped
  resumedAt: -Infinity,
  lifeLostAt: -Infinity,
};

/** The table and what lies on it. Positions and sizes are in CSS pixels. */
const table = {
  width: 0,
  height: 0,
  scale: 1,

  pieces: [], // whole fruit and bombs
  halves: [],
  confetti: [], // drops of juice
  cuts: [], // slits in the paper
  combos: [], // "+3" texts
  notice: null, // "Última vida"
  tear: null, // left by a bomb
};

/** The fingers on the screen, by pointer id, each with its current cut. */
const fingers = new Map();

function clearTable() {
  Object.assign(table, {
    pieces: [],
    halves: [],
    confetti: [],
    cuts: [],
    combos: [],
    notice: null,
    tear: null,
  });

  game.launches = [];

  fingers.forEach((finger) => {
    finger.cut = null;
  });
}
