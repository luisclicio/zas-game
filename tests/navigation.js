// The browser's back button, one step at a time, and the pause button's area.

const isOpen = (id) => byId(id).open;

async function back() {
  history.back();
  await wait(120);
}

Object.assign(store, emptyRecords());
store.played = 5;
goHome();
await waitUntil(() => !hasExtraEntry() && !isDroppingEntry, 1500);

const entriesAtFirst = history.length;

// ---------- the pages and the settings ----------

for (const [button, phase] of [
  ['#recordsButton', 'records'],
  ['#aboutButton', 'about'],
]) {
  click(button);
  check(`${phase} opens`, game.phase === phase && hasExtraEntry(), game.phase);
  await back();
  check(`back leaves ${phase}`, game.phase === 'home' && !hasExtraEntry(), game.phase);
}

click('#settingsButton');
click('#advancedButton');
await back();
check('back closes only the advanced settings', !isOpen('advanced') && isOpen('settings'));
await back();
check('and then the settings', !isOpen('settings') && isResting() && !hasExtraEntry());

click('#recordsButton');
click('#recordsBack');
await wait(150);
check("the game's own button leaves no extra entry", !hasExtraEntry() && game.phase === 'home');

// ---------- a match ----------

startQuietMatch('classic');
await back();
check('back pauses the match', game.paused && isOpen('pause') && hasExtraEntry());

click('#pauseSettings');
await back();
check('back from the settings keeps the pause', !isOpen('settings') && isOpen('pause'));

await back();

check(
  'back from the pause goes on with the match',
  !game.paused && game.phase === 'play' && hasExtraEntry(),
  [game.paused, game.phase],
);

for (let count = 0; count < 5; count++) {
  startQuietMatch('classic');
}

game.lives = 0;
finishMatch();
await waitUntil(() => game.phase === 'over', 2500);
check('matches in a row add no entries', history.length <= entriesAtFirst + 1, history.length);
await back();
check('back from the result goes home', game.phase === 'home' && isResting(), game.phase);

// ---------- the pause button ----------

startQuietMatch('classic');
const icon = document.querySelector('#pauseButton svg').getBoundingClientRect();
const centre = { x: icon.left + icon.width / 2, y: icon.top + icon.height / 2 };

const missed = [
  [-40, 0],
  [28, 0],
  [0, 36],
  [0, -36],
  [-32, 32],
].filter(([dx, dy]) => {
  const target = document.elementFromPoint(centre.x + dx, centre.y + dy);

  return !byId('pauseButton').contains(target);
});

check('the pause button is easy to hit', missed.length === 0, missed);

byId('pauseButton').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
check('it pauses at the touch', game.paused && isOpen('pause'));

byId('pause').dispatchEvent(new MouseEvent('click', { bubbles: true }));
check('the end of that touch does not close the pause', isOpen('pause'));

byId('pause').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
byId('pause').dispatchEvent(new MouseEvent('click', { bubbles: true }));
await wait(80);
check('a touch outside the pause closes it', !isOpen('pause') && !game.paused);

pause();
byId('pause').close('leave');
await wait(200);
check('leaving the match clears the entry', isResting() && !hasExtraEntry());
