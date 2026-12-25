// Classic: lives, the bomb, combos, pause, records and the rhythm.
// Runs inside the page (see run.sh) and answers one line per check.
(async () => {
  const out = [], ok = (n, c, x) => { if (!c) out.push('FAIL ' + n + ' ' + JSON.stringify(x)); else out.push('ok   ' + n); };
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ev = (n, x, y) => canvas.dispatchEvent(new PointerEvent(n, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
  const spin = async ms => { const t = performance.now(); while (performance.now() - t < ms) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); };
  const swipe = async (x1, y1, x2, y2) => { ev('pointerdown', x1, y1); const n = 20; for (let i = 1; i <= n; i++) { ev('pointermove', x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n); await spin(4); } ev('pointerup', x2, y2); };
  const put = (kind, x, y, o = {}) => items.push({ kind, x, y, vx: 0, vy: 0, g: 0, r: RADIUS[kind] * k, rot: 0, spin: 0, still: true, ...o });
  const until = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await wait(15); return Math.round(performance.now() - t); };
  const Y = H * .6, fresh = () => { clearTable(); startMatch('classic'); nextWave = Infinity; };
  const over = () => put('orange', W / 2, H + RADIUS.orange * k + 5, { still: false, vy: 50 });
  Object.assign(store, NO_RECORDS()); store.played = 0; goHome();
  ok('first visit teaches the gesture', view === 'first' && !!items[0], view);
  const m = items[0]; await swipe(m.x - m.r * 1.5, m.y, m.x + m.r * 1.5, m.y);
  ok('slicing the watermelon starts, worth nothing', phase === 'play' && view === 'match' && score === 0 && lives === 3, [phase, score, lives]);
  fresh(); ['orange', 'lime', 'cashew'].forEach((f, i) => put(f, W * (i + 1) / 4, Y)); await swipe(10, Y, W - 10, Y);
  ok('combo: 6 points, 3 fruits, best combo 3', score === 6 && fruits === 3 && bestCombo === 3, [score, fruits, bestCombo]);
  over(); await until(() => lives < 3, 500); ok('a missed fruit costs one life', lives === 2, lives);
  put('bomb', W / 2, H + 200, { still: false, vy: 50 }); await wait(80); ok('a missed bomb costs nothing', lives === 2, lives);
  over(); await until(() => lives < 2, 500); ok('last life is announced', lives === 1 && !!notice && $('status').textContent === 'Última vida', [lives, notice]);
  $('pauseButton').click(); const c = clock; await wait(150); ok('pause stops the clock', paused && $('pause').open && clock === c, [paused, clock - c]);
  document.querySelector('#pause .primary').click(); await wait(120); ok('continue resumes', !paused && clock > c && phase === 'play', [paused, phase]);
  over(); let t = await until(() => phase === 'over', 2500);
  ok('no lives: match over with a record', phase === 'over' && view === 'over' && store.best.classic === 6 && $('overTitle').textContent === 'Novo recorde' && $('overScore').textContent === '6', [phase, store.best, t]);
  ok('record is stored', JSON.parse(localStorage.zas).best.classic === 6, localStorage.zas);
  $('again').click(); ok('play again is immediate and clean', phase === 'play' && score === 0 && lives === 3 && !items.length && $('matchNote').textContent === 'Recorde 6', [phase, score, lives, items.length]);
  nextWave = Infinity; const bombSwipe = async () => { put('bomb', W * .7, Y); ev('pointerdown', 10, Y); for (let x = 10; x < W * .7; x += 12) { ev('pointermove', x, Y); await spin(4); } };
  put('orange', W * .3, Y); await bombSwipe();
  ok('bomb costs one life, announced', phase === 'tear' && lives === 2 && score === 1 && notice.text === 'Menos uma vida', [phase, lives, score, notice]); $('pauseButton').click(); ok('no pause during the tear', !paused, paused);
  t = await until(() => phase === 'play', 2000); ok('the match goes on', phase === 'play' && t < 900, [phase, t]); ev('pointerup', 0, 0);
  await until(() => !tear, 800); ok('the table mends', !tear, tear); await until(() => !cuts.length, 2500); ok('the slit closes', !cuts.length, cuts.length);
  put('lime', W / 2, Y); await swipe(10, Y, W - 10, Y); ok('still cutting after the bomb', score === 2, score);
  await bombSwipe(); ok('second bomb: last life', lives === 1 && notice.text === 'Última vida', [lives, notice]); await until(() => phase === 'play', 2000); ev('pointerup', 0, 0);
  await bombSwipe(); t = await until(() => phase === 'over', 2000); ev('pointerup', 0, 0);
  ok('third bomb ends the match, no record', phase === 'over' && lives === 0 && $('overTitle').textContent === 'Fim de jogo' && $('overLine').textContent === 'Recorde 6' && store.best.classic === 6, [t, phase, lives]);
  $('leave').click(); ok('home shows the record', view === 'home' && $('classicNote').textContent === 'Recorde 6', view);
  $('settingsButton').click(); $('sound').click(); ok('sound is off and stored', store.sound === false && cfg.sound === false && JSON.parse(localStorage.zas).sound === false); $('sound').click();
  $('eraseButton').click(); document.querySelector('#erase .primary').click(); await wait(60); ok('erase clears the record', store.best.classic === 0 && !$('settings').open && $('classicNote').textContent === 'Três vidas', store);
  $('classic').click(); ok('the Classic button also starts', phase === 'play', phase);
  $('pauseButton').click(); $('pause').close('leave'); await wait(60); ok('leaving goes home', phase === 'home' && !paused && view === 'home', [phase, view]);
  // the rhythm, simulated: 100 waves with a player who slices everything
  fresh(); nextWave = clock; paused = true; let peak = 0, sum = 0, n = 0, bombs = 0, seen = new Set(); const by = [];
  while (wave < 100 && n < 4e5) { step(1 / 60, 1e12); n++; peak = Math.max(peak, items.length); sum += items.length; for (const i of [...items]) { if (!seen.has(i)) { seen.add(i); if (i.kind === 'bomb') bombs++; } if (i.kind !== 'bomb' && i.vy > -20) { items.splice(items.indexOf(i), 1); } } if (wave % 10 === 0 && by[wave / 10] === undefined) by[wave / 10] = seen.size; }
  ok('never more than 4 in the air', peak <= 4 && lives === 3, [peak, lives]);
  out.push('rhythm ' + JSON.stringify({ peak, average: +(sum / n).toFixed(2), seconds: Math.round(n / 60), pieces: seen.size, bombs }));
  launchTest: { items = []; wave = 1; launch({ kind: 'orange', lane: .5, speed: PACE.speed(1), low: true, apex: .5, aim: 0, rot: 0, spin: 0 }); const o = items[0]; out.push('flight seconds ' + (-2 * o.vy / o.g).toFixed(2)); }
  goHome(); return [W + 'x' + H].concat(out).join('\n');
})()
