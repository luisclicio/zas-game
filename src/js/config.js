'use strict';
// What tunes the game: advanced settings, rhythm, modes.

/** Advanced settings: [key, label, min, max, step, default, unit]. The defaults were approved by playing a first test of the cut. */
const ADVANCED = [
  ['pace', 'Velocidade das frutas', 60, 160, 5, 100, '%'],
  ['stop', 'Parado encerra o corte', 60, 300, 10, 120, ' ms'],
  ['turn', 'Virada encerra o corte', 60, 170, 5, 110, '°'],
  ['fruitArea', 'Área da fruta', 100, 140, 5, 115, '%'],
  ['bombArea', 'Área da bomba', 50, 100, 5, 80, '%'],
  ['slitMs', 'Duração da fenda', 300, 900, 50, 550, ' ms'],
  ['gap', 'Separação das metades', 6, 24, 1, 12, ' px'],
];
const MIN_SPEED = 150;                       // px/s: a slower finger does not cut
const TEAR_MS = 220, HOLD_MS = 500, COMBO_MS = 550, NOTICE_MS = 1200, ENDING_MS = 700, RESUME_MS = 700, MEND_MS = 300;
const LIVES = 3, MAX_IN_AIR = 4;
const RADIUS = { watermelon: 58, orange: 42, passionfruit: 36, lime: 36, cashew: 40, jaboticaba: 24, bomb: 34 };
const FRUITS = Object.keys(RADIUS).filter(kind => kind !== 'bomb');
/** How the match grows: calm at first, and never a crowd. */
const PACE = {
  speed: wave => 0.68 + 0.14 * Math.min(1, wave / 60),            // 1 was the speed of the first test: too fast
  fruits: wave => (wave <= 5 ? [1] : wave <= 14 ? [1, 1, 2] : [1, 2, 2, 3]),   // drawn from this list
  bomb: wave => (wave <= 6 ? 0 : Math.min(0.15 + wave * 0.006, 0.35)),
  rest: wave => 1900 - 500 * Math.min(1, wave / 60),              // ms between waves
};
/** level: where on PACE each wave falls. Only the modes with lives punish a missed fruit. */
const MODES = {
  classic: { name: 'Clássico', fruit: 'watermelon', lives: true, level: wave => wave },
  timed: { name: 'Contra o tempo', fruit: 'orange', rule: ['60 segundos para cortar', 'A bomba tira 10 pontos'], level: wave => wave + 14, fruits: [2, 2, 3, 3] },
  zen: { name: 'Zen', fruit: 'lime', rule: ['Sem bombas e sem fim', 'Corte à vontade'], bombs: false, level: wave => Math.min(wave, 16) },
  daily: { name: 'Desafio do dia', fruit: 'passionfruit', rule: ['Hoje, todos cortam as mesmas frutas', 'Faça mais pontos que seus amigos'], lives: true, level: wave => wave },
};
const MATCH_MS = 60000, LAST_MS = 10000, RULE_MS = 2000, BOMB_COST = 10;
