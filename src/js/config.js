'use strict';
// What tunes the game: the modes, the rhythm, the sizes and the advanced settings.

/** What "Compartilhar o jogo" sends. index.html has it too, for the link's banner. */
const GAME_ADDRESS = 'https://luisclicio.github.io/zas-game/';

/** Sizes are for a table of 390 x 700; `table.scale` adapts them to the screen. */
const PIECE_RADIUS = {
  watermelon: 58,
  orange: 42,
  passionfruit: 36,
  lime: 36,
  cashew: 40,
  jaboticaba: 24,
  bomb: 34,
};

// The order matters: the daily challenge draws its fruit from this list.
const FRUITS = Object.keys(PIECE_RADIUS).filter((kind) => kind !== 'bomb');

const LIVES = 3;
const MAX_IN_AIR = 4;
const BOMB_COST = 10; // points, in the timed mode
const MIN_CUT_SPEED = 150; // px/s: a slower finger does not cut
const COMBO_FRUITS = 3; // in a single cut

// Durations, in milliseconds.
const MATCH_MS = 60000; // the timed mode
const LAST_SECONDS_MS = 10000;
const RULE_MS = 2000;
const COMBO_MS = 550;
const CONFETTI_MS = 450;
const NOTICE_MS = 1200;
const ENDING_MS = 700;
const RESUME_MS = 700;
const TEAR_MS = 220; // the bomb tears the table,
const TEAR_HOLD_MS = 500; // the tear stays open,
const TEAR_MEND_MS = 300; // and then it closes

/** How a match grows with each wave: calm at first, and never a crowd. */
const PACE = {
  speed: (wave) => 0.68 + 0.14 * Math.min(1, wave / 60),
  /** How many fruits may come; one of the numbers is drawn. */
  fruitCounts: (wave) => {
    if (wave <= 5) {
      return [1];
    }

    if (wave <= 14) {
      return [1, 1, 2];
    }

    return [1, 2, 2, 3];
  },
  bombChance: (wave) => (wave <= 6 ? 0 : Math.min(0.15 + wave * 0.006, 0.35)),
  restMs: (wave) => 1900 - 500 * Math.min(1, wave / 60),
};

/**
 * fruit: the one to slice on the home to start the mode.
 * rule: shown when the match begins.
 * hasLives: a missed fruit or a bomb costs a life.
 * level: which wave of PACE each wave of the mode plays like.
 */
const MODES = {
  classic: {
    name: 'Clássico',
    fruit: 'watermelon',
    hasLives: true,
    hasBombs: true,
    level: (wave) => wave,
  },
  timed: {
    name: 'Contra o tempo',
    fruit: 'orange',
    rule: ['60 segundos para cortar', 'A bomba tira 10 pontos'],
    hasLives: false,
    hasBombs: true,
    level: (wave) => wave + 14,
    fruitCounts: [2, 2, 3, 3],
  },
  zen: {
    name: 'Zen',
    fruit: 'lime',
    rule: ['Sem bombas e sem fim', 'Corte à vontade'],
    hasLives: false,
    hasBombs: false,
    level: (wave) => Math.min(wave, 16),
  },
  daily: {
    name: 'Desafio do dia',
    fruit: 'passionfruit',
    rule: ['Hoje, todos cortam as mesmas frutas', 'Faça mais pontos que seus amigos'],
    hasLives: true,
    hasBombs: true,
    level: (wave) => wave,
  },
};

/** The advanced settings. The `fair` ones stay at their default in the daily challenge. */
const ADVANCED_SETTINGS = [
  {
    key: 'pace',
    label: 'Velocidade das frutas',
    min: 60,
    max: 160,
    step: 5,
    initial: 100,
    unit: '%',
    fair: true,
  },
  {
    key: 'stop',
    label: 'Parado encerra o corte',
    min: 60,
    max: 300,
    step: 10,
    initial: 120,
    unit: ' ms',
  },
  {
    key: 'turn',
    label: 'Virada encerra o corte',
    min: 60,
    max: 170,
    step: 5,
    initial: 110,
    unit: '°',
  },
  {
    key: 'fruitArea',
    label: 'Área da fruta',
    min: 100,
    max: 140,
    step: 5,
    initial: 115,
    unit: '%',
    fair: true,
  },
  {
    key: 'bombArea',
    label: 'Área da bomba',
    min: 50,
    max: 100,
    step: 5,
    initial: 80,
    unit: '%',
    fair: true,
  },
  {
    key: 'slitMs',
    label: 'Duração da fenda',
    min: 300,
    max: 900,
    step: 50,
    initial: 550,
    unit: ' ms',
  },
  {
    key: 'gap',
    label: 'Separação das metades',
    min: 6,
    max: 24,
    step: 1,
    initial: 12,
    unit: ' px',
  },
];
