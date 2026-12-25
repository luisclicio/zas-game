// Settings: the advanced values, where they open from, and broken stored data.

function moveSlider(id, value) {
  byId(id).value = value;
  byId(id).dispatchEvent(new Event('input', { bubbles: true }));
}

/** How strongly a thrown piece falls, which follows the speed setting. */
function measureGravity() {
  table.pieces = [];

  throwPiece({
    kind: 'orange',
    from: 0.5,
    speed: 1,
    staysLow: true,
    height: 0.5,
    aim: 0,
    rotation: 0,
    spin: 0,
  });

  const { gravity } = table.pieces[0];

  table.pieces = [];

  return gravity;
}

const hitRadiusOf = (kind) => hitRadius({ kind, radius: 100 });

store.advanced = {};
applyAdvancedSettings();
store.played = 3;
startQuietMatch('classic');
const normalGravity = measureGravity();

// ---------- opened from the pause ----------

pause();
click('#pauseSettings');

check(
  'settings open over the pause, no erase',
  byId('settings').open && byId('pause').open && byId('eraseButton').hidden,
);

click('#advancedButton');

check(
  'advanced has the 7 sliders at default',
  document.querySelectorAll('#fields input').length === 7 &&
    byId('pace').value === '100' &&
    byId('stop').value === '120',
);

// ---------- changing values ----------

moveSlider('pace', 60);
moveSlider('fruitArea', 140);
moveSlider('bombArea', 50);
click('#hitAreas');

const gravityRatio = measureGravity() / normalGravity;

check(
  'values apply at once',
  settings.pace === 60 &&
    Math.abs(gravityRatio - 0.36) < 0.001 &&
    hitRadiusOf('orange') === 140 &&
    hitRadiusOf('bomb') === 50 &&
    settings.hitAreas,
  [settings.pace, gravityRatio],
);

check('values are stored', savedStore().advanced.pace === 60);

click('#advanced .primary');
click('#settings .primary');
await wait(50);

check(
  'closing both leaves the match paused',
  game.paused && byId('pause').open && game.phase === 'play',
);

click('#pauseSettings');
click('#advancedButton');
check('reopening keeps the values', byId('pace').value === '60' && byId('hitAreas').checked);

click('#resetAdvanced');

check(
  'back to default',
  byId('pace').value === '100' &&
    !byId('hitAreas').checked &&
    settings.stop === 120 &&
    settings.fruitArea === 115 &&
    Math.abs(measureGravity() - normalGravity) < 0.01,
);

// ---------- broken data ----------

store.advanced = { pace: 9999, stop: 'x' };
applyAdvancedSettings();

check('bad stored values are contained', settings.pace === 160 && settings.stop === 120, [
  settings.pace,
  settings.stop,
]);

store.advanced = {};
applyAdvancedSettings();
saveStore();

// ---------- opened from the home ----------

byId('advanced').close();
byId('settings').close();
byId('pause').close('leave');
await wait(250);
click('#settingsButton');
check('erase is back on the home', !byId('eraseButton').hidden && game.phase === 'home');
byId('settings').close();
