// Sets up one scene of the real game, with fictitious records, and freezes it for the picture.
// Runs inside the page (see screenshots.sh), called with the scene's name.
async scene => {
  const wait = ms => new Promise(done => setTimeout(done, ms)), el = id => document.getElementById(id);
  const wide = W > H, day0 = '2026-12-25';
  const put = (kind, x, y, rot = 0.2) => items.push({ kind, x: x * W, y: y * H, vx: 0, vy: 0, g: 0, r: RADIUS[kind] * k, rot, spin: 0, still: true });
  const touch = (name, x, y) => canvas.dispatchEvent(new PointerEvent(name, { pointerId: 7, pointerType: 'touch', clientX: x * W, clientY: y * H }));
  const swipe = async (ax, ay, bx, by, lift = true) => {
    touch('pointerdown', ax, ay);
    for (let i = 1; i <= 20; i++) { touch('pointermove', ax + (bx - ax) * i / 20, ay + (by - ay) * i / 20); await wait(3); }
    if (lift) touch('pointerup', bx, by);
  };
  const begin = next => { restart(next); ruleUntil = 0; nextWave = Infinity; };
  const three = async () => {
    if (wide) {
      put('watermelon', .4, .76); put('orange', .5, .62); put('passionfruit', .6, .48);
      put('cashew', .24, .56, -.2); put('lime', .77, .62, .3); put('bomb', .71, .85, .1);
      await swipe(.325, .865, .665, .389);
    } else {
      put('watermelon', .27, .67); put('orange', .53, .54); put('passionfruit', .77, .42);
      put('cashew', .15, .45, -.2); put('lime', .78, .64, .3); put('bomb', .6, .83, .1);
      await swipe(.07, .77, .93, .34);
    }
    await wait(70);
  };
  const over = result => { clearTable(); phase = 'over'; showOver(result); };

  document.querySelectorAll('dialog[open]').forEach(d => d.close('leave')); await wait(60);
  Object.assign(store, NO_RECORDS(), { best: { classic: 342, timed: 187 }, when: { classic: '2026-12-07', timed: '2026-12-19' }, zen: 1204, played: 9 });
  paused = false; goHome();
  if (scene === 'home') await wait(150);
  if (scene === 'classic') { begin('classic'); score = 122; lives = 2; await three(); }
  if (scene === 'bomb') { begin('classic'); score = 128; lives = 2; put('cashew', .2, .46, -.2); put('lime', .24, .8, .3); put('bomb', .58, .62, .1); await swipe(.12, .72, .58, .62); await wait(330); }
  if (scene === 'timed') { begin('timed'); startedAt = clock - 52400; score = 85; await three(); }
  if (scene === 'zen') { begin('zen'); await three(); items.splice(items.findIndex(i => i.kind === 'bomb'), 1); }
  if (scene === 'daily') { restart('daily'); await wait(150); }
  if (scene === 'record') { mode = 'classic'; day = day0; over({ score: score = 361, previous: 342, record: true, fruits: fruits = 268, bestCombo: bestCombo = 5 }); await wait(1300); }
  if (scene === 'records') { store.daily = { day: today(), best: 156 }; showRecords(); }
  if (scene === 'advanced') { el('settingsButton').click(); el('advancedButton').click(); await wait(150); }
  if (scene === 'card') return drawCard({ title: MODES.daily.name, note: dayLabel(day0), score: 156, stats: '118 frutas, maior combo 5', address: 'luisclicio.github.io/zas-game' }).toDataURL('image/png');
  document.activeElement?.blur();            // no focus ring in the pictures
  await wait(30); paused = true;
  return scene;
}
