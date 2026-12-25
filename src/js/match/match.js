'use strict';
// The match: how it starts, moves and ends.

/** From the home, the sliced fruit keeps falling while the mode's rule shows. */
function startMatch(mode = game.mode, { fromHome = false } = {}) {
  const showsRule = fromHome && MODES[mode].rule;
  const ruleUntil = showsRule ? game.clock + RULE_MS : 0;
  const firstWaveAt = Math.max(ruleUntil, game.clock + 900);

  Object.assign(game, {
    phase: 'play',
    paused: false,
    mode,
    day: today(),
    ruleUntil,
    startedAt: firstWaveAt,
    nextWaveAt: firstWaveAt,
    score: 0,
    lives: LIVES,
    fruits: 0,
    comboBonus: 0,
    bestCombo: 0,
    wave: 0,
    launches: [],
    resumedAt: -Infinity,
    lifeLostAt: -Infinity,
  });

  table.pieces = [];
  table.notice = null;

  store.played++;
  saveStore();
  showScreen('match');
}

/** Starts at once on an empty table. With no mode, plays the last one again. */
function restart(mode) {
  wakeAudio();
  clearTable();
  startMatch(mode, { fromHome: Boolean(mode) });
}

/** The match is decided, but the last fruit falls before the result comes. */
function finishMatch() {
  fingers.forEach(endCut);
  game.phase = 'ending';
  game.endingAt = game.clock;
  game.launches = [];
}

function endMatch() {
  const { previous, isRecord } = game.mode === 'daily' ? recordDaily() : recordBest();

  saveStore();
  clearTable();
  game.phase = 'over';
  showResult({ previous, isRecord });
}

function recordBest() {
  const { mode, score } = game;
  const previous = store.best[mode];
  const isRecord = score > previous;

  if (isRecord) {
    store.best[mode] = score;
    store.when[mode] = today();
  }

  return { previous, isRecord };
}

function recordDaily() {
  const { day, score } = game;
  const playedBefore = store.daily.day === day;
  const previous = playedBefore ? store.daily.best : 0;
  const isRecord = !playedBefore || score >= previous;

  // a match that crossed midnight never replaces the new day's result
  if (isRecord && day >= store.daily.day) {
    store.daily = { day, best: score };
  }

  return { previous, isRecord };
}

const timeLeft = () => clamp(game.startedAt + MATCH_MS - game.clock, 0, MATCH_MS);

/** A missed fruit and a sliced bomb cost the same: one life. */
function loseLife(x) {
  game.lives--;
  game.lifeLostAt = performance.now();

  if (game.lives === 0) {
    return;
  }

  table.notice = {
    text: game.lives === 1 ? 'Última vida' : 'Menos uma vida',
    x: clamp(x, 98, table.width - 98),
    at: game.clock,
  };

  announce(table.notice.text);
}

function missFruit(fruit) {
  loseLife(fruit.x);
  playSound('miss');
  vibrate(25);

  if (game.lives === 0) {
    finishMatch();
  }
}

/** Advances the game by one frame. `now` is the real time, in ms. */
function step(seconds, now) {
  endRestingCuts(now);

  if (game.phase === 'tear' && !leaveTear(now)) {
    return;
  }

  mendTear(now);

  const frameSeconds = seconds * resumeSpeed(now);

  game.clock += frameSeconds * 1000;

  if (game.phase === 'play') {
    if (game.mode === 'timed' && timeLeft() <= 0) {
      finishMatch();

      return;
    }

    throwPieces();
  }

  movePieces(frameSeconds);
  removeFallenPieces();
  removeOldMarks();

  if (game.phase === 'ending' && game.clock - game.endingAt > ENDING_MS) {
    endMatch();
  }
}

/** After a pause, time speeds up little by little: there is still fruit in the air. */
function resumeSpeed(now) {
  return clamp(0.15 + (0.85 * (now - game.resumedAt)) / RESUME_MS, 0, 1);
}

function movePieces(seconds) {
  const fall = (thing, gravity) => {
    thing.vy += gravity * seconds;
    thing.x += thing.vx * seconds;
    thing.y += thing.vy * seconds;
  };

  for (const piece of table.pieces) {
    if (piece.still) {
      continue;
    }

    fall(piece, piece.gravity);
    piece.rotation += piece.spin * seconds;
  }

  for (const half of table.halves) {
    fall(half, half.gravity);

    if (game.clock - half.cutAt > 120) {
      half.rotation += half.spin * seconds;
    }
  }

  for (const drop of table.confetti) {
    fall(drop, 900);
  }
}

function removeFallenPieces() {
  const hasFallen = (piece) =>
    !piece.still && piece.vy > 0 && piece.y > table.height + piece.radius;

  const fallen = table.pieces.filter(hasFallen);

  table.pieces = table.pieces.filter((piece) => !hasFallen(piece));

  for (const piece of fallen) {
    const costsLife = game.phase === 'play' && MODES[game.mode].hasLives;

    if (costsLife && piece.kind !== 'bomb') {
      missFruit(piece);
    }
  }
}

function removeOldMarks() {
  const age = (thing) => game.clock - thing.at;

  table.halves = table.halves.filter((half) => {
    const isVisible = half.y < table.height + half.radius * 2;
    const isFaded = settings.calm && game.clock - half.cutAt > 450;

    return isVisible && !isFaded;
  });

  table.confetti = table.confetti.filter((drop) => age(drop) < CONFETTI_MS);
  table.combos = table.combos.filter((combo) => age(combo) < COMBO_MS);
  table.cuts = table.cuts.filter((cut) => !cut.done || age(cut.points.at(-1)) < settings.slitMs);

  if (table.notice && age(table.notice) > NOTICE_MS) {
    table.notice = null;
  }
}
