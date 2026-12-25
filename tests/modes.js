// Against the clock, Zen, the daily challenge, sharing, home and records.
// Runs inside the page (see run.sh) and answers one line per check.
(async () => {
  const out = [], ok = (n, c, x) => out.push((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x)));
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const ev = (n, x, y) => canvas.dispatchEvent(new PointerEvent(n, { pointerId: 7, pointerType: 'touch', clientX: x, clientY: y, bubbles: true }));
  const spin = async ms => { const t = performance.now(); while (performance.now() - t < ms) await new Promise(r => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); }); };
  const swipe = async (x1, y1, x2, y2, n = 20) => { ev('pointerdown', x1, y1); for (let i = 1; i <= n; i++) { ev('pointermove', x1 + (x2 - x1) * i / n, y1 + (y2 - y1) * i / n); await spin(4); } ev('pointerup', x2, y2); };
  const until = async (f, ms) => { const t = performance.now(); while (!f() && performance.now() - t < ms) await wait(15); return Math.round(performance.now() - t); };
  const put = (kind, x, y, o = {}) => items.push({ kind, x, y, vx: 0, vy: 0, g: 0, r: RADIUS[kind] * k, rot: 0, spin: 0, still: true, ...o });
  const lost = () => put('orange', W / 2, H + RADIUS.orange * k + 5, { still: false, vy: 50 });
  const Y = H * .6, leave = async () => { pause(); $('pause').close('leave'); await wait(50); };
  clearTable(); Object.assign(store, NO_RECORDS()); store.played = 5; store.advanced = {}; applyAdvanced(); goHome(); await wait(50);
  ok('home has four fruits, inside the page, apart from each other', items.length === 4 && items.every(i => i.x - i.r > 0 && i.x + i.r < W && i.y - i.r > 0 && i.y + i.r < H) && items.every((a, n) => items.every((b, m) => n === m || Math.hypot(a.x - b.x, a.y - b.y) > a.r + b.r)), items.map(i => [i.mode, i.x | 0, i.y | 0, i.r | 0]));
  for (const m of Object.keys(MODES)) {
    goHome(); await wait(30); const i = items.find(i => i.mode === m), r = i.r; await swipe(i.x, i.y - r * 1.4, i.x + 6, i.y + r * 1.4, 10);
    ok(`slicing the ${i.kind} starts ${m}`, phase === 'play' && mode === m && !items.length && score === 0 && halves.length === 2, [phase, mode, items.length]);
    await wait(1100); ok(`${m}: rule ${m === 'classic' ? 'absent' : 'shown'}`, $('rule').hidden === (m === 'classic') && $('clock').hidden === (m !== 'timed'), [$('rule').hidden]);
    await leave();
  }
  // against the clock
  restart('timed'); await until(() => clock >= ruleUntil, 3500); await wait(30); ok('timed: rule goes, clock runs', $('rule').hidden && /^(1:00|0:59)$/.test($('clock').textContent), $('clock').textContent);
  nextWave = Infinity; queue = []; items = []; lost(); await wait(100); ok('timed: a missed fruit costs nothing', lives === 3 && phase === 'play' && !notice);
  score = 25; put('bomb', W * .5, Y); await swipe(10, Y, W * .5, Y); ok('timed: bomb takes 10, play goes on', score === 15 && phase === 'play' && tear.minus, [score, phase]);
  const c0 = clock; put('lime', W * .2, H * .8); await swipe(10, H * .8, W * .4, H * .8); ok('timed: can cut while torn', score === 16 && clock > c0, score); await until(() => !tear, 2000); ok('timed: tear mends', !tear);
  score = 4; put('bomb', W * .5, Y); await swipe(10, Y, W * .5, Y); ok('timed: never below zero', score === 0, score);
  pause(); const left = timeLeft(); await wait(200); ok('timed: pause stops the clock', timeLeft() === left && !$('pauseRestart').hidden); $('pause').close(); await wait(50);
  startedAt = clock - 51500; await wait(60); ok('timed: last ten seconds', $('clock').classList.contains('last') && $('clock').textContent === '0:09' && $('status').textContent !== '', $('clock').textContent);
  score = 40; nextWave = Infinity; startedAt = clock - 59900; let t = await until(() => phase === 'over', 2500);
  ok('timed: over with a record', phase === 'over' && $('overTitle').textContent === 'Novo recorde' && store.best.timed === 40 && store.best.classic === 0 && store.when.timed === today() && !$('share').hidden && beaten, [phase, store]);
  $('again').click(); ok('timed: again has no rule', mode === 'timed' && !ruleUntil && score === 0); score = 12; startedAt = clock - 59900; await until(() => phase === 'over', 2500);
  ok('timed: time is up', !beaten && $('overTitle').textContent === 'Tempo esgotado' && $('overLine').textContent === 'Recorde 40', $('overLine').textContent);
  ok('address only when published', address({ protocol: 'https:', hostname: 'a.github.io', host: 'a.github.io', pathname: '/zas/index.html' }) === 'a.github.io/zas' && address({ protocol: 'https:', hostname: 'zas.app', host: 'zas.app', pathname: '/' }) === 'zas.app' && address() === '' && address({ protocol: 'https:', hostname: '10.0.0.2', host: '10.0.0.2', pathname: '/' }) === '');
  // zen
  restart('zen'); nextWave = Infinity; lost(); await wait(100); ok('zen: nothing to lose', lives === 3 && phase === 'play');
  ['orange', 'lime', 'cashew'].forEach((f, i) => put(f, W * (i + 1) / 4, Y)); await swipe(10, Y, W - 10, Y); ok('zen: counts fruits, no combo text', store.zen === 3 && !combos.length, [store.zen, combos.length]);
  pause(); ok('zen: pause says Terminar, no restart', $('pauseRestart').hidden && $('pauseLeave').textContent === 'Terminar' && JSON.parse(localStorage.zas).zen === 3); $('pause').close('leave'); await wait(50); ok('zen: ends at home', phase === 'home' && view === 'home');
  // daily: same content whatever the player does, the screen or the settings
  const sequence = (slices, pace) => { store.advanced = { pace }; applyAdvanced(); clearTable(); startMatch('daily'); paused = true; day = '2026-12-25'; const seen = []; let n = 0, q0 = queue;
    while (wave < 40 && n++ < 2e5) { lives = 3; const before = wave; step(1 / 60, 1e12); if (wave !== before) seen.push(...queue.map(q => [wave, q.kind, q.lane, q.apex, q.aim, q.speed].join())); if (slices) items = items.filter(i => i.kind === 'bomb' || i.vy < -20); }
    return seen.join('|'); };
  const a = sequence(true, 100), b = sequence(false, 160); ok('daily: same sequence for a good and a bad player, at any setting', a === b && a.length > 1000, [a.length, b.length]);
  let h = 0; for (const ch of a) h = Math.imul(h, 31) + ch.charCodeAt(0) | 0; out.push('daily fingerprint ' + h);
  day = '2026-12-26'; wave = 7; queue = []; items = []; newWave(); const other = queue.map(q => q.lane).join(); day = '2026-12-25'; wave = 7; queue = []; newWave(); ok('daily: another day differs', other !== queue.map(q => q.lane).join());
  store.advanced = { pace: 160, fruitArea: 140, bombArea: 50 }; applyAdvanced(); ok('daily: fair values', tuned('pace') === 100 && hitRadius({ r: 100, kind: 'orange' }) === 115 && hitRadius({ r: 100, kind: 'bomb' }) === 80); mode = 'zen'; ok('others: own values', tuned('pace') === 160); store.advanced = {}; applyAdvanced(); paused = false;
  const finishDaily = async s => { restart('daily'); nextWave = Infinity; score = s; fruits = s; lives = 1; lost(); await until(() => phase === 'over', 2500); };
  await finishDaily(20); ok('daily: first result', $('overTitle').textContent === 'Desafio de hoje' && $('overLine').textContent === 'Seu melhor de hoje' && !$('share').hidden && store.daily.best === 20 && store.daily.day === today(), [$('overLine').textContent, store.daily]);
  await finishDaily(9); ok('daily: below the best', $('overLine').textContent === 'Seu melhor de hoje é 20' && store.daily.best === 20, $('overLine').textContent);
  { const t = ctx, c = shareCard(); ok('share card', c.width === 1080 && c.height === 1350 && ctx === t); }
  $('leave').click(); ok('home notes', $('dailyNote').textContent === 'Hoje: 20' && $('timedNote').textContent === 'Recorde 40' && $('classicNote').textContent === 'Três vidas', $('dailyNote').textContent);
  store.daily.day = '2026-12-01'; goHome(); ok('yesterday\'s daily is not today\'s', $('dailyNote').textContent === dayLabel(today()), $('dailyNote').textContent);
  $('recordsButton').click(); const rows = () => [...document.querySelectorAll('#recordList li')].map(l => l.textContent); ok('records list', phase === 'records' && rows().join('|') === 'ClássicoAinda não jogado|Contra o tempoHoje40|Desafio do diaHoje ainda não|ZenFrutas cortadas3', rows());
  dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })); ok('Esc leaves records', phase === 'home');
  Object.assign(store, NO_RECORDS()); $('recordsButton').click(); ok('records empty', !$('noRecords').hidden && $('recordList').hidden); $('recordsPlay').click(); ok('and plays', phase === 'play' && mode === 'classic'); await leave();
  // the rhythm, sliced perfectly
  for (const m of ['timed', 'zen', 'daily']) { clearTable(); startMatch(m); paused = true; nextWave = startedAt = clock; let peak = 0, n = 0, bombs = 0, f = 0; const seen = new Set(), end = clock + 60000;
    while (clock < end - 50 && n++ < 1e5) { step(1 / 60, 1e12); peak = Math.max(peak, items.length); for (const i of [...items]) { if (!seen.has(i)) { seen.add(i); i.kind === 'bomb' ? bombs++ : f++; } if (i.kind !== 'bomb' && i.vy > -20) items.splice(items.indexOf(i), 1); } }
    ok(m + ': at most 4 in the air' + (m === 'zen' ? ', no bombs' : ''), peak <= 4 && (m !== 'zen' || !bombs), [peak, bombs]); out.push(`${m} in 60 s: ${f} fruits, ${bombs} bombs, ${wave} waves`); }
  paused = false; goHome(); localStorage.zas = JSON.stringify({ best: 57, played: 3 }); return [W + 'x' + H].concat(out).join('\n');
})()
