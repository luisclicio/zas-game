'use strict';
// Throwing: which pieces come in each wave, and the arc of each one.

/** Starts the next wave when it is time, and throws the pieces whose moment came. */
function throwPieces() {
  // the daily wave waits for an empty table, so what comes next never depends on the player
  const allowedInAir = game.mode === 'daily' ? 0 : 1;
  const isReady = game.clock >= game.nextWaveAt && game.launches.length === 0;

  if (isReady && table.pieces.length <= allowedInAir) {
    startWave();
  }

  const isDue = (launch) => game.clock >= launch.at;
  const due = game.launches.filter(isDue);

  game.launches = game.launches.filter((launch) => !isDue(launch));
  due.forEach(throwPiece);
}

/**
 * Draws a whole wave. In the daily challenge the date decides everything, so the ORDER of the calls
 * to `random` is part of the game: changing it changes everyone's sequence.
 */
function startWave() {
  game.wave++;
  const mode = MODES[game.mode];
  const level = mode.level(game.wave);
  const random = game.mode === 'daily' ? seededRandom(`${game.day}#${game.wave}`) : Math.random;

  const drawsBomb = random() < (mode.hasBombs ? PACE.bombChance(level) : 0);
  const hasBomb = drawsBomb && !table.pieces.some((piece) => piece.kind === 'bomb');
  const bombs = hasBomb ? 1 : 0;
  const wantedFruits = pickFrom(mode.fruitCounts || PACE.fruitCounts(level), random);
  const total = bombs + Math.min(wantedFruits, MAX_IN_AIR - table.pieces.length - bombs);

  // each piece gets its own lane of the table's middle 76%
  const laneWidth = 0.76 / total;
  const lanes = shuffle([...Array(total).keys()], random);

  game.launches = lanes.map((lane, index) => ({
    kind: hasBomb && index === 0 ? 'bomb' : pickFrom(FRUITS, random),
    at: game.clock + index * randomBetween(80, 200, random),
    from: 0.12 + laneWidth * (lane + randomBetween(0.25, 0.75, random)),
    speed: PACE.speed(level),
    staysLow: random() < 0.85,
    height: random(),
    aim: randomBetween(-0.2, 0.9, random),
    rotation: randomBetween(-0.5, 0.5, random),
    spin: randomBetween(-1.1, 1.1, random),
  }));

  game.nextWaveAt = game.clock + (PACE.restMs(level) * 100) / difficultySetting('pace');
}

/**
 * Puts a piece in the air.
 * A launch is in fractions of the table, so it looks the same on any screen:
 * from: where it leaves, 0 is the left edge and 1 the right one.
 * height: where the arc's top falls between the highest point allowed (0) and the lowest (1).
 * aim: how much it heads to the middle of the table.
 */
function throwPiece({ kind, from, speed, staysLow, height, aim, rotation, spin }) {
  const radius = PIECE_RADIUS[kind] * table.scale;
  const pace = (speed * difficultySetting('pace')) / 100;
  const gravity = 900 * (table.height / 844) * pace * pace;

  const x = from * table.width;
  const y = table.height + radius * 1.3;
  const top = arcTop(radius, staysLow, height);
  const vy = -Math.sqrt(2 * gravity * (y - top));
  const flightSeconds = (-2 * vy) / gravity;

  const middle = table.width / 2;
  const landing = clamp(middle + (middle - x) * aim, radius, table.width - radius);

  table.pieces.push({
    kind,
    x,
    y,
    vx: (landing - x) / flightSeconds,
    vy,
    gravity,
    radius,
    rotation,
    spin: settings.calm ? 0 : spin,
  });
}

/** Most pieces stay below the printed score, even at their highest. Zen has no score. */
function arcTop(radius, staysLow, height) {
  const limit = game.mode === 'zen' ? 48 : scoreBottom();
  const belowScore = limit + radius + 8;

  if (staysLow) {
    const lowest = Math.max(belowScore + 40, table.height * 0.66);

    return belowScore + (lowest - belowScore) * height;
  }

  const highest = radius + 20;

  return highest + (belowScore - highest) * height;
}
