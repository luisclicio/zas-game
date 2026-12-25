// Draws the banner of a shared link, 1200 x 630, with the game's own brushes.
// banner.sh runs this function inside the page.

async () => {
  const PIECES = [
    { kind: 'cashew', x: 690, y: 150, radius: 74, degrees: -14 },
    { kind: 'lime', x: 1085, y: 505, radius: 72, degrees: 20 },
    { kind: 'bomb', x: 1090, y: 135, radius: 66, degrees: 10 },
  ];

  const HALVES = [
    { kind: 'watermelon', side: 0, x: 868, y: 268, radius: 150, degrees: -24 },
    { kind: 'watermelon', side: 1, x: 912, y: 366, radius: 150, degrees: 156 },
    { kind: 'orange', side: 0, x: 668, y: 440, radius: 82, degrees: -24 },
    { kind: 'orange', side: 1, x: 700, y: 512, radius: 82, degrees: 156 },
  ];

  await document.fonts.load('600 40px Fredoka');

  const banner = document.createElement('canvas');

  banner.width = 1200;
  banner.height = 630;
  const brush = banner.getContext('2d');

  brush.fillStyle = COLOR.page;
  brush.fillRect(0, 0, banner.width, banner.height);

  for (const piece of PIECES) {
    drawPiece(brush, ART[piece.kind].whole, { ...piece, rotation: toRadians(piece.degrees) });
  }

  for (const half of HALVES) {
    const place = { ...half, rotation: toRadians(half.degrees) };

    drawPiece(brush, ART[half.kind].halves[half.side], place);
  }

  // the logo is made for the shared picture, much smaller
  brush.save();
  brush.translate(310, 250);
  brush.scale(3.7, 3.7);
  drawLogo(brush, 0, 0);
  brush.restore();

  const line = { x: 310, size: 36, color: COLOR.ink };

  drawText(brush, 'Corte as frutas, fuja da bomba', { ...line, y: 425 });
  drawText(brush, 'Sem anúncios', { ...line, y: 475, color: COLOR.dim });

  return banner.toDataURL('image/png');
};
