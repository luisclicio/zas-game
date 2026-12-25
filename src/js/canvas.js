'use strict';
// The canvas and the brushes shared by the match, the result and the picture to share.

const canvas = byId('table');
const context = canvas.getContext('2d');
let pixelRatio = 1;

/** ART holds each piece as SVG paths on a circle of radius 100; the canvas needs them as Path2D. */
function prepareArt() {
  for (const { whole, halves = [] } of Object.values(ART)) {
    for (const shape of [whole, ...halves].flat()) {
      shape.path = new Path2D(shape.d);
    }
  }
}

prepareArt();

/** Fits the canvas to the window. Pieces in the air keep their place when a phone turns. */
function resizeTable() {
  const before = { width: table.width, height: table.height, scale: table.scale };

  table.width = innerWidth;
  table.height = innerHeight;
  table.scale = clamp(Math.min(table.width / 390, table.height / 700), 0.75, 1.4);

  pixelRatio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(table.width * pixelRatio);
  canvas.height = Math.round(table.height * pixelRatio);

  const isFirstTime = before.width === 0;

  if (isFirstTime) {
    return;
  }

  const stretchX = table.width / before.width;
  const stretchY = table.height / before.height;

  for (const thing of [...table.pieces, ...table.halves, ...table.confetti]) {
    thing.x *= stretchX;
    thing.vx *= stretchX;
    thing.y *= stretchY;
    thing.vy *= stretchY;
    thing.radius *= table.scale / before.scale;

    if (thing.gravity) {
      thing.gravity *= stretchY;
    }
  }
}

/** Runs `paint` with the origin moved, and puts everything back. */
function paintAt(brush, { x, y, rotation = 0, scale = 1 }, paint) {
  brush.save();
  brush.translate(x, y);
  brush.rotate(rotation);
  brush.scale(scale, scale);
  paint();
  brush.restore();
}

/** Paints a piece, whole or half, over its hard paper shadow. */
function drawPiece(brush, shapes, { x, y, radius, rotation = 0 }) {
  const shadowOffset = clamp(radius * 0.13, 1.5, 9);
  const scale = radius / 100;

  paintAt(brush, { x: x + shadowOffset * 0.4, y: y + shadowOffset, rotation, scale }, () => {
    brush.fillStyle = COLOR.shade;

    for (const shape of shapes) {
      if (shape.shadow) {
        brush.fill(shape.path);
      }
    }
  });

  paintAt(brush, { x, y, rotation, scale }, () => {
    brush.lineCap = 'round';
    brush.lineJoin = 'round';
    brush.lineWidth = 8;

    for (const shape of shapes) {
      if (shape.line) {
        brush.strokeStyle = shape.color;
        brush.stroke(shape.path);
      } else {
        brush.fillStyle = shape.color;
        brush.fill(shape.path);
      }
    }
  });
}

/** Text centered on a point. */
function drawText(brush, text, { x, y, size, weight = 500, color }) {
  brush.font = `${weight} ${size}px Fredoka, system-ui, sans-serif`;
  brush.fillStyle = color;
  brush.textAlign = 'center';
  brush.textBaseline = 'middle';
  brush.fillText(text, x, y);
}

function drawCircle(brush, { x, y, radius }, { fill, stroke, lineWidth = 1 }) {
  brush.beginPath();
  brush.arc(x, y, radius, 0, FULL_TURN);

  if (fill) {
    brush.fillStyle = fill;
    brush.fill();
  }

  if (stroke) {
    brush.strokeStyle = stroke;
    brush.lineWidth = lineWidth;
    brush.stroke();
  }
}

/** A piece as an SVG for the page, from the same art. */
function pieceSvg(kind) {
  const shapes = ART[kind].whole;
  const line = 'fill="none" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"';

  const toPath = ({ d, color, line: isLine }) =>
    isLine ? `<path d="${d}" stroke="${color}" ${line}/>` : `<path d="${d}" fill="${color}"/>`;

  const shadow = shapes
    .filter((shape) => shape.shadow)
    .map((shape) => toPath({ ...shape, color: COLOR.shade }));

  return `
    <svg viewBox="-124 -124 248 248" aria-hidden="true">
      <g transform="translate(5 13) rotate(-12)">${shadow.join('')}</g>
      <g transform="rotate(-12)">${shapes.map(toPath).join('')}</g>
    </svg>`;
}
