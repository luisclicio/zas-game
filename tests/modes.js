// Against the clock, Zen, the daily challenge, sharing, the home and the records.

async function leaveMatch() {
  pause();
  byId('pause').close('leave');
  await wait(50);
}

const almostOver = () => game.clock - MATCH_MS + 100;

clearTable();
Object.assign(store, emptyRecords());
store.played = 5;
store.advanced = {};
applyAdvancedSettings();
goHome();
await wait(50);

// ---------- the home ----------

const isInsideThePage = ({ x, y, radius }) =>
  x - radius > 0 && x + radius < table.width && y - radius > 0 && y + radius < table.height;

const isApartFromOthers = (piece) =>
  table.pieces.every(
    (other) => other === piece || distance(piece, other) > piece.radius + other.radius,
  );

check(
  'home has four fruits, inside the page, apart from each other',
  table.pieces.length === 4 &&
    table.pieces.every(isInsideThePage) &&
    table.pieces.every(isApartFromOthers),
  table.pieces.map(({ mode, x, y, radius }) => [mode, x, y, radius].join(' ')),
);

for (const mode of Object.keys(MODES)) {
  goHome();
  await wait(30);
  const { kind, x, y, radius } = table.pieces.find((piece) => piece.mode === mode);

  await swipe({ x, y: y - radius * 1.4 }, { x: x + 6, y: y + radius * 1.4 }, 10);

  check(
    `slicing the ${kind} starts ${mode}`,
    game.phase === 'play' &&
      game.mode === mode &&
      table.pieces.length === 0 &&
      game.score === 0 &&
      table.halves.length === 2,
    [game.phase, game.mode, table.pieces.length],
  );

  await wait(1100);
  const hasRule = mode !== 'classic';

  check(
    `${mode}: rule ${hasRule ? 'shown' : 'absent'}`,
    byId('rule').hidden === !hasRule && byId('clock').hidden === (mode !== 'timed'),
  );

  await leaveMatch();
}

// ---------- against the clock ----------

restart('timed');
await waitUntil(() => game.clock >= game.ruleUntil, 3500);
await wait(30);

check(
  'timed: rule goes, clock runs',
  byId('rule').hidden && ['1:00', '0:59'].includes(textOf('clock')),
  textOf('clock'),
);

game.nextWaveAt = Infinity;
game.launches = [];
table.pieces = [];
dropFruit();
await wait(100);

check(
  'timed: a missed fruit costs nothing',
  game.lives === 3 && game.phase === 'play' && table.notice === null,
);

const tableMiddle = { x: table.width / 2, y: middleY };

game.score = 25;
putPiece('bomb', tableMiddle.x, middleY);
await swipe({ x: 10, y: middleY }, tableMiddle);

check(
  'timed: bomb takes 10, play goes on',
  game.score === 15 && game.phase === 'play' && table.tear.showsCost,
  [game.score, game.phase],
);

const tornClock = game.clock;
const lowY = table.height * 0.8;

putPiece('lime', table.width * 0.2, lowY);
await swipe({ x: 10, y: lowY }, { x: table.width * 0.4, y: lowY });
check('timed: can cut while torn', game.score === 16 && game.clock > tornClock, game.score);

await waitUntil(() => table.tear === null, 2000);
check('timed: tear mends', table.tear === null);

game.score = 4;
putPiece('bomb', tableMiddle.x, middleY);
await swipe({ x: 10, y: middleY }, tableMiddle);
check('timed: never below zero', game.score === 0, game.score);

pause();
const pausedTimeLeft = timeLeft();

await wait(200);

check(
  'timed: pause stops the clock',
  timeLeft() === pausedTimeLeft && !byId('pauseRestart').hidden,
);

byId('pause').close();
await wait(50);

game.startedAt = game.clock - 51500;
await wait(60);

check(
  'timed: last ten seconds',
  byId('clock').classList.contains('last') && textOf('clock') === '0:09' && textOf('status') !== '',
  textOf('clock'),
);

game.score = 40;
game.nextWaveAt = Infinity;
game.startedAt = almostOver();
await waitUntil(() => game.phase === 'over', 2500);

check(
  'timed: over with a record',
  game.phase === 'over' &&
    textOf('overTitle') === 'Novo recorde' &&
    store.best.timed === 40 &&
    store.best.classic === 0 &&
    store.when.timed === today() &&
    isNewRecord,
  [game.phase, store],
);

click('#again');

check(
  'timed: again has no rule',
  game.mode === 'timed' && game.ruleUntil === 0 && game.score === 0,
);

game.score = 12;
game.startedAt = almostOver();
await waitUntil(() => game.phase === 'over', 2500);

check(
  'timed: time is up',
  !isNewRecord && textOf('overTitle') === 'Tempo esgotado' && textOf('overLine') === 'Recorde 40',
  textOf('overLine'),
);

// ---------- the address on the shared picture ----------

const addressAt = (url) => publicAddress(new URL(url));

check(
  'address only when published',
  addressAt('https://a.github.io/zas/index.html') === 'a.github.io/zas' &&
    addressAt('https://zas.app/') === 'zas.app' &&
    addressAt('https://10.0.0.2/') === '' &&
    publicAddress() === '',
);

// ---------- Zen ----------

startQuietMatch('zen');
dropFruit();
await wait(100);
check('zen: nothing to lose', game.lives === 3 && game.phase === 'play');

putThreeFruits();
await swipeAcross();

check('zen: counts fruits, no combo text', store.zen === 3 && table.combos.length === 0, [
  store.zen,
  table.combos.length,
]);

pause();

check(
  'zen: pause says Terminar, no restart',
  byId('pauseRestart').hidden && textOf('pauseLeave') === 'Terminar' && savedStore().zen === 3,
);

byId('pause').close('leave');
await wait(50);
check('zen: ends at home', game.phase === 'home' && currentScreen === 'home');

// ---------- the daily challenge: the same for everyone ----------

/** The pieces still to come in the wave, as text. The first one leaves at once: it is not here. */
const describeLaunches = () =>
  game.launches.map(({ kind, from, height, aim, speed }) =>
    [game.wave, kind, from, height, aim, speed].join(),
  );

/** What the first 40 waves of a day throw. */
function dailySequence({ slicesFruit, pace }) {
  store.advanced = { pace };
  applyAdvancedSettings();
  clearTable();
  startMatch('daily');
  game.paused = true;
  game.day = '2026-12-25';

  const thrown = [];

  for (let frame = 0; game.wave < 40 && frame < 200000; frame++) {
    const waveBefore = game.wave;

    game.lives = 3;
    step(1 / 60, 1e12);

    if (game.wave !== waveBefore) {
      thrown.push(...describeLaunches());
    }

    if (slicesFruit) {
      table.pieces = table.pieces.filter((piece) => piece.kind === 'bomb' || piece.vy < -20);
    }
  }

  return thrown.join('|');
}

function fingerprint(text) {
  let hash = 0;

  for (const character of text) {
    hash = (Math.imul(hash, 31) + character.charCodeAt(0)) | 0;
  }

  return hash;
}

function waveOf(day, wave) {
  game.day = day;
  game.wave = wave - 1;
  table.pieces = [];
  startWave();

  return describeLaunches().join('|');
}

const goodPlayer = dailySequence({ slicesFruit: true, pace: 100 });
const badPlayer = dailySequence({ slicesFruit: false, pace: 160 });

check(
  'daily: same sequence for a good and a bad player, at any setting',
  goodPlayer === badPlayer && goodPlayer.length > 1000,
  [goodPlayer.length, badPlayer.length],
);

// run.sh compares it between the screen sizes
note(`daily fingerprint ${fingerprint(goodPlayer)}`);
check('daily: another day differs', waveOf('2026-12-26', 8) !== waveOf('2026-12-25', 8));

const hitRadiusOf = (kind) => hitRadius({ kind, radius: 100 });

store.advanced = { pace: 160, fruitArea: 140, bombArea: 50 };
applyAdvancedSettings();

check(
  'daily: fair values',
  difficultySetting('pace') === 100 && hitRadiusOf('orange') === 115 && hitRadiusOf('bomb') === 80,
);

game.mode = 'zen';
check('others: own values', difficultySetting('pace') === 160);

store.advanced = {};
applyAdvancedSettings();
game.paused = false;

// ---------- the daily challenge: the result ----------

async function finishDaily(score) {
  startQuietMatch('daily');
  Object.assign(game, { score, fruits: score, lives: 1 });
  dropFruit();
  await waitUntil(() => game.phase === 'over', 2500);
}

await finishDaily(20);

check(
  'daily: first result',
  textOf('overTitle') === 'Desafio de hoje' &&
    textOf('overLine') === 'Seu melhor de hoje' &&
    store.daily.best === 20 &&
    store.daily.day === today(),
  [textOf('overLine'), store.daily],
);

await finishDaily(9);

check(
  'daily: below the best',
  textOf('overLine') === 'Seu melhor de hoje é 20' && store.daily.best === 20,
  textOf('overLine'),
);

const card = createResultCard();

check('share card', card.width === 1080 && card.height === 1350);

// ---------- sharing ----------

/** Runs `action` with some browser functions replaced, and puts them back. */
async function withBrowser(replacements, action) {
  for (const [target, name, value] of replacements) {
    Object.defineProperty(target, name, { value, configurable: true });
  }

  await action();

  for (const [target, name] of replacements) {
    delete target[name];
  }
}

const shareText = () => byId('share').textContent.trim();
const shared = [];

const phone = [
  [window, 'matchMedia', () => ({ matches: true })],
  [navigator, 'canShare', () => true],
  [navigator, 'share', async ({ files }) => shared.push(files[0].name)],
];

await withBrowser(phone, shareResult);
check('sharing on a phone opens its menu', shared[0] === `zas-${today()}.png`, shared);

const copied = [];

const computer = [
  [window, 'matchMedia', () => ({ matches: false })],
  [navigator, 'clipboard', { write: async ([item]) => copied.push(item.types[0]) }],
];

await withBrowser(computer, shareResult);

check(
  'sharing on a computer copies the picture',
  copied[0] === 'image/png' && shareText() === 'Imagem copiada',
  [copied, shareText()],
);

const saved = [];

const withoutClipboard = [
  [window, 'matchMedia', () => ({ matches: false })],
  [navigator, 'clipboard', undefined],
  [HTMLAnchorElement.prototype, 'click', () => saved.push('file')],
];

const originalClick = HTMLAnchorElement.prototype.click;

await withBrowser(withoutClipboard, shareResult);
HTMLAnchorElement.prototype.click = originalClick;

check(
  'without a clipboard, the picture is saved',
  saved.length === 1 && shareText() === 'Imagem salva',
  [saved, shareText()],
);

await waitUntil(() => shareText() === 'Compartilhar', 3000);
check('the share button goes back to normal', shareText() === 'Compartilhar');

// ---------- the home's notes ----------

click('#leave');

check(
  'home notes',
  textOf('dailyNote') === 'Hoje: 20' &&
    textOf('timedNote') === 'Recorde 40' &&
    textOf('classicNote') === 'Três vidas',
  textOf('dailyNote'),
);

store.daily.day = '2026-12-01';
goHome();

check(
  "yesterday's daily is not today's",
  textOf('dailyNote') === formatDay(today()),
  textOf('dailyNote'),
);

// ---------- the records ----------

click('#recordsButton');
const rows = [...document.querySelectorAll('#recordList li')].map((row) => row.textContent.trim());

check(
  'records list',
  game.phase === 'records' &&
    rows[0] === 'ClássicoAinda não jogado' &&
    rows[1] === 'Contra o tempoHoje40' &&
    rows[2] === 'Desafio do diaHoje ainda não' &&
    rows[3] === 'ZenFrutas cortadas3',
  rows,
);

dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
check('Esc leaves records', game.phase === 'home');

Object.assign(store, emptyRecords());
click('#recordsButton');
check('records empty', !byId('noRecords').hidden && byId('recordList').hidden);

click('#recordsPlay');
check('and plays', game.phase === 'play' && game.mode === 'classic');
await leaveMatch();

// ---------- the about page ----------

click('#aboutButton');

check(
  'about shows every piece of the game',
  game.phase === 'about' &&
    [...document.querySelectorAll('#about li')].every((row) => row.querySelector('svg')) &&
    document.querySelectorAll('#about li').length === Object.keys(PIECE_RADIUS).length,
);

const about = byId('about');

check('about fits the width', about.scrollWidth <= about.clientWidth, about.scrollWidth);

const gameShared = [];
const shareGameText = () => byId('shareGame').textContent.trim();

await withBrowser(
  [
    [window, 'matchMedia', () => ({ matches: true })],
    [navigator, 'canShare', () => true],
    [navigator, 'share', async ({ url }) => gameShared.push(url)],
  ],
  shareGame,
);

check('the game is shared by the phone menu', gameShared[0] === GAME_ADDRESS, gameShared);

await withBrowser(
  [
    [window, 'matchMedia', () => ({ matches: false })],
    [navigator, 'clipboard', { writeText: async (text) => gameShared.push(text) }],
  ],
  shareGame,
);

check(
  'on a computer, its address is copied',
  gameShared[1] === GAME_ADDRESS && shareGameText() === 'Link copiado',
  [gameShared, shareGameText()],
);

check(
  'the banner of the link has the same address',
  document.querySelector('meta[property="og:url"]').content === GAME_ADDRESS,
);

dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
check('Esc leaves about', game.phase === 'home' && currentScreen === 'home', currentScreen);

const shortcuts = document.querySelector('#home nav').getBoundingClientRect();

check('the home shortcuts fit', shortcuts.left >= 0 && shortcuts.right <= innerWidth, shortcuts);

// ---------- the rhythm: one minute of each mode ----------

for (const mode of ['timed', 'zen', 'daily']) {
  startQuietMatch(mode);
  game.paused = true;
  game.startedAt = game.clock;
  game.nextWaveAt = game.clock;
  const end = game.clock + MATCH_MS - 50;
  const totals = simulateMatch(() => game.clock >= end);

  check(`${mode}: at most 4 in the air`, totals.most <= 4, totals);

  if (mode === 'zen') {
    check('zen: no bombs', totals.bombs === 0, totals);
  }

  note(`${mode} in 60 s: ${totals.fruits} fruits, ${totals.bombs} bombs, ${game.wave} waves`);
}

game.paused = false;
goHome();

// ---------- records from the first version, read by the next visit ----------

localStorage.setItem(STORAGE_KEY, JSON.stringify({ best: 57, played: 3 }));
loadStore();
check('an old single record becomes the Classic one', store.best.classic === 57, store.best);
