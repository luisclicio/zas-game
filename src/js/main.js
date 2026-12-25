'use strict';
// Buttons, pointer input and the loop. Loads last.

// ---------- buttons ----------
for (const m of Object.keys(MODES)) $(m).addEventListener('click', () => restart(m));
$('again').addEventListener('click', () => restart());
$('share').addEventListener('click', share);
$('recordsButton').addEventListener('click', showRecords);
$('recordsBack').addEventListener('click', goHome);
$('recordsPlay').addEventListener('click', () => restart('classic'));
$('leave').addEventListener('click', goHome);
for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });

// ---------- pointer ----------
canvas.addEventListener('pointerdown', e => {
  if (e.pointerType === 'mouse' && e.button) return;
  wakeAudio();
  try { canvas.setPointerCapture(e.pointerId); } catch { /* the pointer is already gone */ }
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: e.timeStamp, cut: null });
});
canvas.addEventListener('pointermove', e => {
  const f = fingers.get(e.pointerId); if (!f) return;
  const all = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
  for (const p of all.length ? all : [e]) move(f, p.clientX, p.clientY, p.timeStamp);
});
for (const name of ['pointerup', 'pointercancel']) canvas.addEventListener(name, e => {
  const f = fingers.get(e.pointerId); if (f) { endCut(f); fingers.delete(e.pointerId); }
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
addEventListener('resize', () => { measure(); if (phase === 'home') placeFruits(); });

// ---------- loop ----------
let last = performance.now();
function frame(t) {
  const dt = clamp((t - last) / 1000, 0, 0.034), now = performance.now(); last = t;
  if (!paused) step(dt, now);
  if (view === 'match') updateMatch();
  draw(now, dt); requestAnimationFrame(frame);
}
measure();
document.fonts.load('600 40px Fredoka').finally(() => { goHome(); requestAnimationFrame(frame); });
