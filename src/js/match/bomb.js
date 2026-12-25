'use strict';
// The bomb tears the paper of the table. With lives, the match stops until the tear mends.

const TEAR_TONGUES = 9;

function explode(bomb) {
  table.pieces = table.pieces.filter((piece) => piece !== bomb);
  const isTimed = game.mode === 'timed';

  table.tear = createTear(bomb, { isSmall: isTimed });

  if (isTimed) {
    // the clock does not stop
    game.score = Math.max(0, game.score - BOMB_COST);
    table.tear.mendAt = table.tear.at + TEAR_MS + TEAR_HOLD_MS;
    announce(`Menos ${BOMB_COST} pontos`);
  } else {
    game.phase = 'tear';
    loseLife(bomb.x);
  }

  fingers.forEach((finger) => {
    if (finger.cut) {
      finger.cut.done = true;
    }

    finger.cut = null;
  });

  playSound('tear');
  vibrate([30, 40, 60]);
}

/** A hole with a ragged rim, tongues of paper folded outwards and, in the large one, scraps. */
function createTear({ x, y }, { isSmall }) {
  const radius = (isSmall ? 46 : 92) * table.scale;

  const pointAt = (angle, length) => ({
    x: Math.cos(angle) * length,
    y: Math.sin(angle) * length,
    angle,
  });

  const rim = Array.from({ length: TEAR_TONGUES }, (_, index) => {
    const angle = (FULL_TURN * (index + randomBetween(-0.38, 0.38))) / TEAR_TONGUES;

    return pointAt(angle, radius * randomBetween(0.72, 1.12));
  });

  const tongues = rim.map((start, index) => {
    const isLast = index === TEAR_TONGUES - 1;
    const end = rim[(index + 1) % TEAR_TONGUES];
    const between = (start.angle + end.angle + (isLast ? FULL_TURN : 0)) / 2;
    const isLong = index % 3 === 0;
    const length = isLong ? randomBetween(1.35, 1.7) : randomBetween(1.08, 1.3);
    const tip = pointAt(between + randomBetween(-0.16, 0.16), radius * length);

    return [start, tip, end];
  });

  const scraps = Array.from({ length: isSmall ? 0 : 7 }, (_, index) => ({
    ...pointAt((FULL_TURN * (index + 0.4)) / 7, radius * randomBetween(1.6, 1.85)),
    size: radius * randomBetween(0.05, 0.1),
    rotation: randomBetween(0, 3),
  }));

  return { x, y, rim, tongues, scraps, showsCost: isSmall, at: performance.now(), mendAt: null };
}

/** While the table is torn the world stands still. Returns whether the match is on again. */
function leaveTear(now) {
  if (now - table.tear.at <= TEAR_MS + TEAR_HOLD_MS) {
    return false;
  }

  if (game.lives === 0) {
    endMatch();

    return false;
  }

  game.phase = 'play';
  game.resumedAt = now;
  game.nextWaveAt = Math.max(game.nextWaveAt, game.clock + 900);
  table.tear.mendAt = now;

  return true;
}

function mendTear(now) {
  const { tear } = table;

  if (tear && tear.mendAt !== null && now - tear.mendAt > TEAR_MEND_MS) {
    table.tear = null;
  }
}
