// Settings: advanced values, where they open from, and bad stored data.
// Runs inside the page (see run.sh) and answers one line per check.
(async () => {
  const out = [], ok = (n, c, x) => out.push((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : ' ' + JSON.stringify(x))), wait = ms => new Promise(r => setTimeout(r, ms));
  const set = (id, v) => { $(id).value = v; $(id).dispatchEvent(new Event('input', { bubbles: true })); };
  store.advanced = {}; applyAdvanced(); store.played = 3; restart('classic'); nextWave = Infinity; wave = 1;
  const speed = () => { items = []; launch({ kind: 'orange', lane: .5, speed: 1, low: true, apex: .5, aim: 0, rot: 0, spin: 0 }); const g = items[0].g; items = []; return g; }, base = speed();
  pause(); $('pauseSettings').click(); ok('settings open over the pause, no erase', $('settings').open && $('pause').open && $('eraseButton').hidden);
  $('advancedButton').click(); ok('advanced has the 7 sliders at default', document.querySelectorAll('#fields input').length === 7 && $('pace').value === '100' && $('stop').value === '120');
  set('pace', 60); set('fruitArea', 140); set('bombArea', 50); $('hitAreas').click();
  ok('values apply at once', cfg.pace === 60 && Math.abs(speed() / base - .36) < .001 && hitRadius({ r: 100, kind: 'orange' }) === 140 && hitRadius({ r: 100, kind: 'bomb' }) === 50 && cfg.hitAreas, [cfg.pace, speed() / base]);
  ok('values are stored', JSON.parse(localStorage.zas).advanced.pace === 60);
  document.querySelector('#advanced .primary').click(); document.querySelector('#settings .primary').click(); await wait(50);
  ok('closing both leaves the match paused', paused && $('pause').open && phase === 'play', [paused, phase]);
  $('pauseSettings').click(); $('advancedButton').click(); ok('reopening keeps the values', $('pace').value === '60' && $('hitAreas').checked);
  $('resetAdvanced').click(); ok('back to default', $('pace').value === '100' && !$('hitAreas').checked && cfg.stop === 120 && cfg.fruitArea === 115 && Math.abs(speed() - base) < .01);
  store.advanced = { pace: 9999, stop: 'x' }; applyAdvanced(); ok('bad stored values are contained', cfg.pace === 160 && cfg.stop === 120, [cfg.pace, cfg.stop]); store.advanced = {}; applyAdvanced(); save();
  $('advanced').close(); $('settings').close(); $('pause').close('leave'); await wait(250); $('settingsButton').click(); ok('erase is back on the home', !$('eraseButton').hidden && phase === 'home'); $('settings').close();
  return [W + 'x' + H].concat(out).join('\n');
})()
