'use strict';
// Paints the table in each frame.

function draw(now, seconds) {
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  context.fillStyle = COLOR.page;
  context.fillRect(0, 0, table.width, table.height);

  if (game.phase === 'records') {
    return;
  }

  if (game.phase === 'over') {
    drawLeftovers();
    drawRibbons(seconds);

    return;
  }

  const isHome = game.phase === 'home';

  if (!isHome && game.mode !== 'zen') {
    drawScore();
  }

  table.cuts.forEach(drawSlit);

  if (table.tear) {
    drawTear(table.tear, now);
  }

  table.halves.forEach(drawHalf);
  table.pieces.forEach(drawWholePiece);
  table.confetti.forEach(drawDrop);
  table.combos.forEach(drawCombo);

  if (isHome) {
    if (currentScreen === 'first') {
      drawLesson();
    }

    return;
  }

  if (MODES[game.mode].hasLives) {
    drawLives();
  }

  if (table.notice) {
    drawNotice(table.notice);
  }
}

// ---------- the printed score ----------

function scoreBox() {
  const isWide = table.width >= 700;
  const size = Math.min(isWide ? 240 : 180, table.width * 0.46, table.height * 0.32);

  return { size, y: Math.max(table.height * (isWide ? 0.23 : 0.22), size * 0.5 + 40) };
}

/** Fruit is thrown below this line, to leave the score readable. */
function scoreBottom() {
  const { y, size } = scoreBox();

  return y + size * 0.38;
}

function drawScore() {
  const box = scoreBox();
  const text = String(game.score);
  const size = box.size * Math.min(1, 3 / text.length); // from four digits on, it shrinks

  drawText(context, text, {
    x: table.width / 2,
    y: box.y + size * 0.04,
    size,
    weight: 600,
    color: COLOR.print,
  });
}

// ---------- pieces ----------

function drawWholePiece(piece) {
  drawPiece(context, ART[piece.kind].whole, piece);

  if (settings.hitAreas) {
    const color = piece.kind === 'bomb' ? '#F29A7D' : COLOR.green;

    drawCircle(context, { ...piece, radius: hitRadius(piece) }, { stroke: color, lineWidth: 2 });
  }
}

/** The halves part in the first moments, and then just fall. */
function drawHalf(half) {
  const parting = progress(game.clock - half.cutAt - 10, 110);
  const apart = settings.gap * table.scale * (1 - (1 - parting) ** 2);

  drawPiece(context, ART[half.kind].halves[half.side], {
    ...half,
    x: half.x + half.awayX * apart,
    y: half.y + half.awayY * apart,
  });
}

function drawDrop(drop) {
  const radius = drop.radius * (1 - progress(game.clock - drop.at, CONFETTI_MS));

  drawCircle(context, { ...drop, radius }, { fill: drop.color });
}

function drawCombo(combo) {
  const { scale } = table;
  const pulse = settings.calm ? 1 : 1.15 - 0.15 * progress(game.clock - combo.at, 120);

  paintAt(context, { ...combo, scale: pulse * scale }, () => {
    drawText(context, `+${combo.count}`, { x: 0, y: -8, size: 34, weight: 600, color: COLOR.ink });
    drawText(context, `${combo.count} frutas`, { x: 0, y: 18, size: 14, color: COLOR.dim });
  });
}

// ---------- the slit left by a cut ----------

/** Each point opens and closes at its own age, so the slit heals from where it started. */
function drawSlit(cut) {
  const points = cut.points.filter((point) => game.clock - point.at < settings.slitMs);
  let length = 0;

  for (let i = 1; i < points.length; i++) {
    length += distance(points[i - 1], points[i]);
  }

  if (length < 12) {
    return;
  }

  const edge = slitEdge(points, length);
  const none = () => 0;
  const shadow = (point) => point.width * 0.5 + point.lift * 2;
  const lip = (point) => point.width * 0.5 + point.lift * 1.3;
  const upperSide = (point) => -point.width * 0.7;
  const lowerSide = (point) => point.width * 0.5;

  fillBand(edge, none, shadow, COLOR.shade, 2 * table.scale);
  fillBand(edge, none, lip, COLOR.surface);
  fillBand(edge, upperSide, lowerSide, COLOR.slit);
}

/** For each point: which way the paper lifts, how open the slit is and how high its lip rises. */
function slitEdge(points, length) {
  let walked = 0;

  return points.map((point, index) => {
    const before = points[Math.max(0, index - 1)];
    const after = points[Math.min(points.length - 1, index + 1)];

    if (index > 0) {
      walked += distance(before, point);
    }

    const span = distance(before, after) || 1;
    let normalX = -(after.y - before.y) / span;
    let normalY = (after.x - before.x) / span;

    // the lip that rises is always the lower one
    if (normalY < 0 || (normalY === 0 && normalX < 0)) {
      normalX = -normalX;
      normalY = -normalY;
    }

    const age = game.clock - point.at;
    const opening = clamp(0.4 + age / 50, 0, 1);
    const closing = 1 - progress(age - 120, settings.slitMs - 120) ** 1.6;
    const taper = Math.min(1, walked / 60, (length - walked) / 36); // thin at both ends
    const size = table.scale * opening * closing * taper;

    return {
      x: point.x,
      y: point.y,
      normalX,
      normalY,
      width: 5.5 * size,
      lift: clamp(2 + point.speed / 1500, 2, 4) * size, // a faster cut lifts more paper
    };
  });
}

/** Fills between two lines that follow the edge, each at its own distance from it. */
function fillBand(edge, nearDistance, farDistance, color, offsetY = 0) {
  const offset = (point, away) => ({
    x: point.x + point.normalX * away,
    y: point.y + point.normalY * away + offsetY,
  });

  const near = edge.map((point) => offset(point, nearDistance(point)));
  const far = edge.map((point) => offset(point, farDistance(point))).reverse();

  tracePolygon([...near, ...far]);
  context.fillStyle = color;
  context.fill();
}

function tracePolygon(points, offsetX = 0, offsetY = 0) {
  context.beginPath();

  for (const { x, y } of points) {
    context.lineTo(x + offsetX, y + offsetY);
  }

  context.closePath();
}

// ---------- the tear left by a bomb ----------

function drawTear(tear, now) {
  const isMending = tear.mendAt !== null && now > tear.mendAt;

  if (isMending && settings.calm) {
    return;
  }

  const opening = progress(now - tear.at, TEAR_MS);
  const openScale = settings.calm ? 1 : 1 - 0.85 * (1 - opening) ** 3;
  const mendScale = isMending ? 1 - progress(now - tear.mendAt, TEAR_MEND_MS) ** 2 : 1;

  if (mendScale === 0) {
    return;
  }

  paintAt(context, { x: tear.x, y: tear.y, scale: openScale * mendScale }, () => {
    const { scale } = table;

    context.fillStyle = COLOR.shade;

    for (const tongue of tear.tongues) {
      tracePolygon(tongue, 3 * scale, 8 * scale);
      context.fill();
    }

    context.fillStyle = COLOR.ink;
    tracePolygon(tear.rim);
    context.fill();

    for (const scrap of tear.scraps) {
      const { size } = scrap;

      paintAt(context, { x: scrap.x, y: scrap.y, rotation: scrap.rotation }, () => {
        context.fillRect(-size, -size, size * 2, size * 1.7);
      });
    }

    context.fillStyle = COLOR.surface;
    context.strokeStyle = COLOR.border;
    context.lineWidth = 1;

    for (const tongue of tear.tongues) {
      tracePolygon(tongue);
      context.fill();
      context.stroke();
    }

    if (tear.showsCost) {
      const place = { x: 0, y: 2 * scale, size: 26 * scale };

      drawText(context, `−${BOMB_COST}`, { ...place, weight: 600, color: COLOR.surface });
    }
  });
}

// ---------- lives and notices ----------

function drawLives() {
  const header = document.querySelector('#match header').getBoundingClientRect();
  const y = header.top + header.height / 2;
  const radius = 10 * Math.min(table.scale, 1.3);
  const nudge = table.width < 700 ? 14 : 0; // away from the record's text, on a phone

  for (let index = 0; index < LIVES; index++) {
    const x = table.width / 2 + (index - 1) * radius * 3.2 + nudge;

    if (index < game.lives) {
      drawPiece(context, ART.orange.whole, { x, y, radius });
      continue;
    }

    const wasJustLost = index === game.lives && !settings.calm;
    const pop = wasJustLost ? 1 - progress(performance.now() - game.lifeLostAt, 400) : 0;
    const ring = { x, y, radius: radius * (0.9 + pop * 0.8) };

    drawCircle(context, ring, { stroke: '#B9A88E', lineWidth: 2 });
  }
}

function drawNotice({ text, x }) {
  const y = table.height - 118 - 14 * table.scale;

  context.beginPath();
  context.roundRect(x - 82, y - 23, 164, 46, 23);
  context.fillStyle = COLOR.ink;
  context.fill();
  drawText(context, text, { x, y: y + 1, size: 18, color: COLOR.surface });
}

// ---------- the first visit ----------

/** The gesture to learn, as perforated paper across the fruit, and the bomb to avoid. */
function drawLesson() {
  const [fruit] = table.pieces;

  if (!fruit) {
    return;
  }

  for (let hole = -6; hole <= 6; hole++) {
    const along = hole / 6;

    const place = {
      x: fruit.x + along * fruit.radius * 1.6,
      y: fruit.y - along * fruit.radius * 0.7,
      radius: 4.5,
    };

    drawCircle(context, place, { fill: COLOR.surface, stroke: COLOR.ink, lineWidth: 1.5 });
  }

  const spot = byId('bombSpot').getBoundingClientRect();

  drawPiece(context, ART.bomb.whole, {
    x: spot.left + spot.width / 2,
    y: spot.top + spot.height * 0.6,
    radius: spot.height * 0.34,
    rotation: 0.17,
  });
}
