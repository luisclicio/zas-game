'use strict';
// The result of a match, with the fruit left on the table and ribbons for a new record.

const RIBBON_COLORS = ['#E4574C', '#F3A13C', '#8DB03F', '#7B4A94', '#EDB52F'];

let isNewRecord = false; // whether the last match set one; the shared picture tells it
let ribbons = [];

function showResult({ previous, isRecord }) {
  const { score, fruits, comboBonus, bestCombo } = game;

  // a day's best is good, but not a record to celebrate
  isNewRecord = isRecord && game.mode !== 'daily';

  byId('over').classList.toggle('record', isNewRecord);
  byId('overTitle').textContent = resultTitle();
  byId('overScore').textContent = score;
  byId('overScore').style.setProperty('--digits', Math.max(3, String(score).length));
  byId('overLine').textContent = resultLine(previous, isRecord);
  byId('overFruits').textContent = fruits;
  byId('overBonus').textContent = comboBonus;
  byId('overCombo').textContent = bestCombo;
  resetShareButton(byId('share'));
  showScreen('over');

  ribbons = [];

  if (isNewRecord) {
    throwRibbons();
    playSound('record');
  }

  announce(`${resultTitle()}. ${score} pontos.`);
  focusOn('again');
}

function resultTitle() {
  if (game.mode === 'daily') {
    return 'Desafio de hoje';
  }

  if (isNewRecord) {
    return 'Novo recorde';
  }

  return game.mode === 'timed' ? 'Tempo esgotado' : 'Fim de jogo';
}

function resultLine(previous, isRecord) {
  if (game.mode === 'daily') {
    return isRecord ? 'Seu melhor de hoje' : `Seu melhor de hoje é ${formatNumber(previous)}`;
  }

  if (isRecord) {
    return previous ? `O anterior era ${formatNumber(previous)}` : 'É o primeiro de muitos';
  }

  return previous ? `Recorde ${formatNumber(previous)}` : 'Sem recorde ainda';
}

/** Sliced fruit around the buttons on a large screen, or in the empty space of a phone's. */
function drawLeftovers() {
  const { width, height } = table;
  const space = byId('leftovers').getBoundingClientRect();
  const middle = space.top + space.height / 2;
  const isLarge = width >= 700 && height >= 600;

  if (!isLarge && space.height < 90) {
    return;
  }

  const leftovers = isLarge
    ? [
        { kind: 'watermelon', x: 0.14, y: height * 0.72, radius: 74, degrees: -28 },
        { kind: 'orange', x: 0.23, y: height * 0.84, radius: 50, degrees: 160 },
        { kind: 'passionfruit', x: 0.86, y: height * 0.7, radius: 58, degrees: 24 },
        { kind: 'watermelon', x: 0.78, y: height * 0.86, radius: 64, degrees: 195 },
      ]
    : [
        { kind: 'watermelon', x: 0.23, y: middle, radius: 50, degrees: -22 },
        { kind: 'orange', x: 0.47, y: middle + 24, radius: 38, degrees: 168 },
        { kind: 'passionfruit', x: 0.66, y: middle, radius: 34, degrees: 14 },
        { kind: 'orange', x: 0.85, y: middle + 18, radius: 36, degrees: -30 },
      ];

  for (const { kind, x, y, radius, degrees } of leftovers) {
    const place = { x: x * width, y, radius, rotation: toRadians(degrees) };

    drawPiece(context, ART[kind].halves[0], place);
  }
}

function throwRibbons() {
  if (settings.calm) {
    return;
  }

  const count = Math.round(clamp(table.width / 14, 26, 70));

  ribbons = Array.from({ length: count }, (_, index) => ({
    x: randomBetween(0, table.width),
    y: randomBetween(-table.height * 0.6, -10),
    speed: randomBetween(110, 210),
    sway: randomBetween(0, FULL_TURN),
    rotation: randomBetween(0, FULL_TURN),
    color: RIBBON_COLORS[index % RIBBON_COLORS.length],
  }));
}

function drawRibbons(seconds) {
  for (const ribbon of ribbons) {
    ribbon.y += ribbon.speed * seconds;
    ribbon.sway += seconds * 2;
    ribbon.rotation += seconds * 2;
    const x = ribbon.x + Math.sin(ribbon.sway) * 14;

    paintAt(context, { x, y: ribbon.y, rotation: ribbon.rotation }, () => {
      context.fillStyle = ribbon.color;
      context.fillRect(-8, -4, 16, 8);
    });
  }

  ribbons = ribbons.filter((ribbon) => ribbon.y < table.height + 20);
}

byId('again').addEventListener('click', () => restart());
byId('leave').addEventListener('click', goHome);
