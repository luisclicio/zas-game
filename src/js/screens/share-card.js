'use strict';
// The result as a picture: 1080 x 1350, laid out on 360 x 450.

const CARD = { width: 360, height: 450, scale: 3 };

const CARD_FRUITS = [
  { kind: 'watermelon', x: 62, y: 318, radius: 44, degrees: -24 },
  { kind: 'orange', x: 142, y: 334, radius: 32, degrees: 168 },
  { kind: 'passionfruit', x: 216, y: 316, radius: 31, degrees: 14 },
  { kind: 'lime', x: 296, y: 330, radius: 34, degrees: -30 },
];

/** The slit across the logo, on 300 x 64. The same as in the title of index.html. */
const LOGO_SLIT = [
  { d: 'M2 62Q180 50 299 4Q180 58 2 62Z', color: COLOR.shade },
  { d: 'M0 60Q180 42 300 2Q180 54 0 60Z', color: COLOR.surface },
  { d: 'M0 60Q140 18 300 2Q170 46 0 60Z', color: COLOR.slit },
];

/** Without an address, the card has none and the rest gets its space. */
function drawCard({ title, note, score, stats, isRecord, address }) {
  const card = document.createElement('canvas');

  card.width = CARD.width * CARD.scale;
  card.height = CARD.height * CARD.scale;
  const brush = card.getContext('2d');

  brush.scale(CARD.scale, CARD.scale);
  brush.fillStyle = COLOR.page;
  brush.fillRect(0, 0, CARD.width, CARD.height);

  const x = CARD.width / 2;
  const raise = address ? 12 : 0;
  const scoreText = String(score);

  drawText(brush, title, { x, y: 42, size: 26, weight: 600, color: COLOR.ink });
  drawText(brush, note, { x, y: 69, size: 16, color: COLOR.dim });

  drawText(brush, scoreText, {
    x,
    y: 160,
    size: 160 * Math.min(1, 3 / scoreText.length),
    weight: 600,
    color: isRecord ? COLOR.brand : COLOR.ink,
  });

  drawText(brush, stats, { x, y: 248 - raise / 2, size: 18, color: COLOR.dim });

  for (const fruit of CARD_FRUITS) {
    const place = { ...fruit, y: fruit.y - raise, rotation: toRadians(fruit.degrees) };

    drawPiece(brush, ART[fruit.kind].halves[0], place);
  }

  drawLogo(brush, x, 407 - raise);

  if (address) {
    drawAddress(brush, address, x);
  }

  return card;
}

function drawLogo(brush, x, y) {
  drawText(brush, 'Zás', { x, y, size: 56, weight: 600, color: COLOR.ink });
  const width = brush.measureText('Zás').width * 1.32;

  brush.save();
  brush.translate(x - width / 2, y - 13);
  brush.scale(width / 300, 23 / 64);

  for (const { d, color } of LOGO_SLIT) {
    brush.fillStyle = color;
    brush.fill(new Path2D(d));
  }

  brush.restore();
}

/** A long address shrinks to fit. */
function drawAddress(brush, address, x) {
  const widest = CARD.width - 32;

  brush.font = '500 15px Fredoka, system-ui, sans-serif';
  const size = 15 * Math.min(1, widest / brush.measureText(address).width);

  drawText(brush, address, { x, y: 432, size, color: COLOR.dim });
}
