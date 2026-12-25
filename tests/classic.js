// Classic: the first visit, lives, combos, the bomb, the pause, the record and the rhythm.

const pageState = () => ({
  phase: game.phase,
  screen: currentScreen,
  score: game.score,
  lives: game.lives,
});

/** Swipes into a bomb and leaves the finger down, as a player who did not see it. */
async function hitBomb() {
  const bombX = table.width * 0.7;

  putPiece('bomb', bombX, middleY);
  touch('pointerdown', 10, middleY);

  for (let x = 10; x < bombX; x += 12) {
    touch('pointermove', x, middleY);
    await waitBriefly(4);
  }
}

// ---------- the first visit ----------

Object.assign(store, emptyRecords());
store.played = 0;
goHome();
check('first visit teaches the gesture', currentScreen === 'first' && table.pieces.length === 1);

const lesson = table.pieces[0];
const lessonReach = lesson.radius * 1.5;

await swipe({ x: lesson.x - lessonReach, y: lesson.y }, { x: lesson.x + lessonReach, y: lesson.y });

check(
  'slicing the watermelon starts, worth nothing',
  game.phase === 'play' && currentScreen === 'match' && game.score === 0 && game.lives === 3,
  pageState(),
);

// ---------- combos and lives ----------

startQuietMatch('classic');
putThreeFruits();
await swipeAcross();

check(
  'combo: 6 points, 3 fruits, bonus 3, best combo 3',
  game.score === 6 && game.fruits === 3 && game.comboBonus === 3 && game.bestCombo === 3,
  [game.score, game.fruits, game.comboBonus, game.bestCombo],
);

dropFruit();
await waitUntil(() => game.lives < 3, 500);
check('a missed fruit costs one life', game.lives === 2, game.lives);

putPiece('bomb', table.width / 2, table.height + 200, { still: false, vy: 50 });
await wait(80);
check('a missed bomb costs nothing', game.lives === 2, game.lives);

dropFruit();
await waitUntil(() => game.lives < 2, 500);

check(
  'last life is announced',
  game.lives === 1 && table.notice !== null && textOf('status') === 'Última vida',
  [game.lives, table.notice],
);

// ---------- the pause ----------

click('#pauseButton');
const pausedClock = game.clock;

await wait(150);
check('pause stops the clock', game.paused && byId('pause').open && game.clock === pausedClock);

click('#pause .primary');
await wait(120);
check('continue resumes', !game.paused && game.clock > pausedClock && game.phase === 'play');

// ---------- the end and the record ----------

dropFruit();
await waitUntil(() => game.phase === 'over', 2500);

check(
  'no lives: match over with a record',
  currentScreen === 'over' &&
    store.best.classic === 6 &&
    textOf('overTitle') === 'Novo recorde' &&
    textOf('overScore') === '6' &&
    textOf('overBonus') === '3',
  pageState(),
);

check('record is stored', savedStore().best.classic === 6, savedStore());

click('#again');

check(
  'play again is immediate and clean',
  game.phase === 'play' &&
    game.score === 0 &&
    game.lives === 3 &&
    table.pieces.length === 0 &&
    textOf('matchNote') === 'Recorde 6',
  pageState(),
);

// ---------- the bomb ----------

game.nextWaveAt = Infinity;
putPiece('orange', table.width * 0.3, middleY);
await hitBomb();

check(
  'bomb costs one life, announced',
  game.phase === 'tear' &&
    game.lives === 2 &&
    game.score === 1 &&
    table.notice.text === 'Menos uma vida',
  pageState(),
);

click('#pauseButton');
check('no pause during the tear', !game.paused);

const tornFor = await waitUntil(() => game.phase === 'play', 2000);

check('the match goes on', game.phase === 'play' && tornFor < 900, tornFor);
touch('pointerup', 0, 0);

await waitUntil(() => table.tear === null, 800);
check('the table mends', table.tear === null);

await waitUntil(() => table.cuts.length === 0, 2500);
check('the slit closes', table.cuts.length === 0, table.cuts.length);

putPiece('lime', table.width / 2, middleY);
await swipeAcross();
check('still cutting after the bomb', game.score === 2, game.score);

await hitBomb();
check('second bomb: last life', game.lives === 1 && table.notice.text === 'Última vida');
await waitUntil(() => game.phase === 'play', 2000);
touch('pointerup', 0, 0);

await hitBomb();
await waitUntil(() => game.phase === 'over', 2000);
touch('pointerup', 0, 0);

check(
  'third bomb ends the match, no record',
  game.phase === 'over' &&
    game.lives === 0 &&
    textOf('overTitle') === 'Fim de jogo' &&
    textOf('overLine') === 'Recorde 6' &&
    store.best.classic === 6,
  pageState(),
);

// ---------- a mouse whose release got lost ----------

const mouse = (type, x, buttons) => touch(type, x, middleY, { pointerType: 'mouse', buttons });

startQuietMatch('classic');
mouse('pointerdown', 100, 1);
mouse('pointermove', 160, 1);
check('a pressed mouse opens a slit', table.cuts.length === 1 && fingers.size === 1);

table.cuts = [];
mouse('pointermove', 220, 0);
mouse('pointermove', 280, 0);
check('a mouse that is not pressed opens none', table.cuts.length === 0 && fingers.size === 0);

game.lives = 0;
finishMatch();
await waitUntil(() => game.phase === 'over', 2500);

// ---------- the home and the settings ----------

click('#leave');

check(
  'home shows the record',
  currentScreen === 'home' && textOf('classicNote') === 'Recorde 6',
  currentScreen,
);

click('#settingsButton');
click('#sound');
check('sound is off and stored', !store.sound && !settings.sound && !savedStore().sound);
click('#sound');

click('#eraseButton');
click('#erase .primary');
await wait(60);

check(
  'erase clears the record',
  store.best.classic === 0 && !byId('settings').open && textOf('classicNote') === 'Três vidas',
  store,
);

click('#classic');
check('the Classic button also starts', game.phase === 'play', game.phase);

click('#pauseButton');
byId('pause').close('leave');
await wait(60);
check('leaving goes home', game.phase === 'home' && !game.paused && currentScreen === 'home');

// ---------- the rhythm ----------

startQuietMatch('classic');
game.nextWaveAt = game.clock;
game.paused = true;
const totals = simulateMatch(() => game.wave >= 100);

check('never more than 4 in the air', totals.most <= 4 && game.lives === 3, totals);

const averageInAir = (totals.inAir / totals.frames).toFixed(2);
const seconds = Math.round(totals.frames / 60);

note(`100 waves in ${seconds} s: ${totals.fruits} fruits, ${totals.bombs} bombs`);
note(`in the air: ${averageInAir} on average, ${totals.most} at most`);
goHome();
