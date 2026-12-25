'use strict';
// The cut: from the finger's movement to the sliced fruit.

function startCut(finger, x, y) {
  finger.cut = {
    points: [{ x, y, at: game.clock, speed: 0 }],
    heading: null, // the direction it began with
    sliced: [],
    done: false,
  };

  table.cuts.push(finger.cut);
}

function endCut(finger) {
  const { cut } = finger;

  finger.cut = null;

  if (!cut) {
    return;
  }

  cut.done = true;

  if (cut.sliced.length >= COMBO_FRUITS && game.phase === 'play') {
    scoreCombo(cut);
  }
}

/** A finger that stops moving ends its cut, even without a new event. */
function endRestingCuts(now) {
  fingers.forEach((finger) => {
    if (finger.cut && now - finger.movedAt > settings.stop) {
      endCut(finger);
    }
  });
}

/** Each fruit already gave a point; the combo doubles them. */
function scoreCombo(cut) {
  const count = cut.sliced.length;

  game.score += count;
  game.comboBonus += count;
  game.bestCombo = Math.max(game.bestCombo, count);

  if (game.mode !== 'zen') {
    table.combos.push({ ...comboPlace(cut), count, at: game.clock });
  }

  playSound('combo');
}

/** Beside the middle of the cut, on the side with fewer pieces. */
function comboPlace(cut) {
  const { scale } = table;
  const first = cut.sliced[0];
  const last = cut.sliced.at(-1);
  const middle = { x: (first.x + last.x) / 2, y: (first.y + last.y) / 2 };
  const length = distance(first, last);

  const heading =
    length > 1
      ? { x: (last.x - first.x) / length, y: (last.y - first.y) / length }
      : cut.heading || { x: 1, y: 0 };

  const away = Math.max(...cut.sliced.map((fruit) => fruit.radius)) + 40 * scale;

  const places = [1, -1].map((side) => {
    const marginX = 16 + 40 * scale;

    const place = {
      x: clamp(middle.x - heading.y * away * side, marginX, table.width - marginX),
      y: clamp(
        middle.y + heading.x * away * side,
        scoreBottom() + 30 * scale,
        table.height - 16 - 28 * scale,
      ),
    };

    const isNear = (piece) => distance(piece, place) < piece.radius + 46 * scale;
    const crowd = [...table.pieces, ...table.halves].filter(isNear).length;
    // the halves are about to fall on the lower side
    const penalty = place.y > middle.y ? 2 : 0;

    return { ...place, crowd: crowd + penalty };
  });

  const [oneSide, otherSide] = places;

  return otherSide.crowd < oneSide.crowd ? otherSide : oneSide;
}

/** `time` is the event's own, in ms, which tells the finger's speed better than the frame's. */
function moveFinger(finger, x, y, time) {
  const from = { x: finger.x, y: finger.y };
  const to = { x, y };
  const moved = distance(from, to);
  const canCut = !game.paused && (game.phase === 'play' || game.phase === 'home');

  if (!canCut) {
    Object.assign(finger, { x, y, time, movedAt: time });

    return;
  }

  if (moved < 4) {
    // a resting finger takes its new place, so a slow drift never adds up to a cut
    if (time - finger.time > 40) {
      Object.assign(finger, { x, y, time });
    }

    return;
  }

  if (finger.cut && time - finger.movedAt > settings.stop) {
    endCut(finger);
  }

  if (!finger.cut) {
    startCut(finger, from.x, from.y);
  }

  const speed = (moved / clamp(time - finger.time, 1, 40)) * 1000;
  const point = { x, y, at: game.clock, speed };

  Object.assign(finger, { x, y, time, movedAt: time });
  finger.cut.points.push(point);

  if (hasTurned(finger.cut)) {
    endCut(finger);
    startCut(finger, from.x, from.y);
    finger.cut.points.push(point);
  }

  if (speed >= MIN_CUT_SPEED) {
    sliceBetween(finger, from, to);
  }
}

/** Compares the last 24 px with the first direction, which catches reversals and circles. */
function hasTurned(cut) {
  const { points } = cut;
  const end = points.at(-1);
  let index = points.length - 1;

  while (index > 0 && distance(points[index], end) < 24) {
    index--;
  }

  const start = points[index];
  const length = distance(start, end);

  if (length < 24) {
    return false;
  }

  const heading = { x: (end.x - start.x) / length, y: (end.y - start.y) / length };

  if (!cut.heading) {
    cut.heading = heading;

    return false;
  }

  const cosine = heading.x * cut.heading.x + heading.y * cut.heading.y;
  const degrees = (Math.acos(clamp(cosine, -1, 1)) * 180) / Math.PI;

  return degrees > settings.turn;
}

/** Slices what the finger crossed, in the order it met them. A bomb ends the cut. */
function sliceBetween(finger, from, to) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const crossed = [];

  for (const piece of table.pieces) {
    // how far along the movement the finger was closest to the piece, from 0 to 1
    const along = clamp(
      ((piece.x - from.x) * dx + (piece.y - from.y) * dy) / (dx * dx + dy * dy || 1),
      0,
      1,
    );

    const closest = { x: from.x + dx * along, y: from.y + dy * along };

    if (distance(closest, piece) <= hitRadius(piece)) {
      crossed.push({ piece, along });
    }
  }

  crossed.sort((a, b) => a.along - b.along);

  for (const { piece } of crossed) {
    // on the home, the first fruit sliced clears the others
    if (!table.pieces.includes(piece)) {
      continue;
    }

    if (piece.kind === 'bomb') {
      explode(piece);

      return;
    }

    slice(piece, Math.atan2(dy, dx), finger.cut);
  }
}

/** Fruit is easier to hit than it looks, and the bomb harder. */
function hitRadius(piece) {
  const area = difficultySetting(piece.kind === 'bomb' ? 'bombArea' : 'fruitArea');

  return (piece.radius * area) / 100;
}

function slice(fruit, cutAngle, cut) {
  table.pieces = table.pieces.filter((piece) => piece !== fruit);
  cut.sliced.push({ x: fruit.x, y: fruit.y, radius: fruit.radius });

  // the lower half stays on the side that was down: the cashew's nut never swaps ends
  const isUpsideDown = Math.cos(cutAngle - fruit.rotation) < 0;
  const angle = isUpsideDown ? cutAngle + Math.PI : cutAngle;

  table.halves.push(createHalf(fruit, angle, 0), createHalf(fruit, angle, 1));

  if (!settings.calm) {
    splashJuice(fruit, angle);
  }

  playSound('cut');
  vibrate(8);

  if (game.phase === 'home') {
    startMatch(fruit.mode, { fromHome: true });

    return;
  }

  game.score++;
  game.fruits++;

  if (game.mode === 'zen') {
    store.zen++;
  }
}

/** side: 0 is the upper half and 1 the lower one. They part at a right angle to the cut. */
function createHalf(fruit, angle, side) {
  const direction = side === 0 ? -1 : 1;
  const awayX = -Math.sin(angle) * direction;
  const awayY = Math.cos(angle) * direction;

  return {
    kind: fruit.kind,
    side,
    x: fruit.x,
    y: fruit.y,
    radius: fruit.radius,
    awayX,
    awayY,
    vx: fruit.vx + awayX * 70 * table.scale,
    vy: fruit.vy + awayY * 50 * table.scale,
    gravity: (1215 * table.height) / 844,
    rotation: angle + (side === 0 ? 0 : Math.PI),
    spin: settings.calm ? 0 : direction * randomBetween(1.4, 2.8),
    cutAt: game.clock,
  };
}

function splashJuice(fruit, cutAngle) {
  for (let count = 0; count < 9; count++) {
    const side = Math.random() < 0.5 ? 1 : -1;
    const angle = cutAngle + (side * Math.PI) / 2 + randomBetween(-0.9, 0.9);
    const speed = randomBetween(120, 380) * table.scale;

    table.confetti.push({
      x: fruit.x + Math.cos(angle) * fruit.radius * 0.7,
      y: fruit.y + Math.sin(angle) * fruit.radius * 0.7,
      vx: Math.cos(angle) * speed + fruit.vx * 0.5,
      vy: Math.sin(angle) * speed + fruit.vy * 0.3,
      radius: randomBetween(2.2, 5) * table.scale,
      color: ART[fruit.kind].juice,
      at: game.clock,
    });
  }
}
