'use strict';
// The cut: from the finger to sliced fruit.

function openCut(finger, x, y) {
  finger.cut = { points: [{ x, y, at: clock, v: 0 }], heading: null, hits: [], done: false };
  cuts.push(finger.cut);
}
function endCut(finger) {
  const cut = finger.cut; finger.cut = null;
  if (!cut) return;
  cut.done = true;
  const n = cut.hits.length;
  if (n >= 3 && phase === 'play') { score += n; if (mode !== 'zen') showCombo(cut, n); bestCombo = Math.max(bestCombo, n); play('combo'); }
}
function showCombo(cut, n) {
  const a = cut.hits[0], b = cut.hits[n - 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
  const len = Math.hypot(b.x - a.x, b.y - a.y), dir = len > 1 ? { x: (b.x - a.x) / len, y: (b.y - a.y) / len } : cut.heading || { x: 1, y: 0 };
  const away = Math.max(...cut.hits.map(h => h.r)) + 40 * k;
  const sides = [1, -1].map(s => {
    const x = clamp(mx - dir.y * away * s, 16 + 40 * k, W - 16 - 40 * k), y = clamp(my + dir.x * away * s, scoreBottom() + 30 * k, H - 16 - 28 * k);
    const crowd = items.concat(halves).filter(i => Math.hypot(i.x - x, i.y - y) < i.r + 46 * k).length;
    return { x, y, crowd: crowd + (y > my ? 2 : 0) };   // the halves are about to fall on the lower side
  }).sort((p, q) => p.crowd - q.crowd);
  combos.push({ x: sides[0].x, y: sides[0].y, n, at: clock });
}

function move(f, x, y, t) {
  const from = { x: f.x, y: f.y }, dist = Math.hypot(x - f.x, y - f.y);
  if (paused || (phase !== 'play' && phase !== 'home')) { Object.assign(f, { x, y, t, moved: t }); return; }
  if (dist < 4) {
    // re-anchor a resting finger, so a slow drift never adds up to a cut
    if (t - f.t > 40) Object.assign(f, { x, y, t });
    return;
  }
  if (f.cut && t - f.moved > cfg.stop) endCut(f);
  if (!f.cut) openCut(f, from.x, from.y);
  const v = dist / clamp(t - f.t, 1, 40) * 1000;
  Object.assign(f, { x, y, t, moved: t });
  f.cut.points.push({ x, y, at: clock, v });
  if (turned(f.cut)) { endCut(f); openCut(f, from.x, from.y); f.cut.points.push({ x, y, at: clock, v }); }
  if (v >= MIN_SPEED) hit(f, from, { x, y });
}
/** The heading of the last 24 px against the heading the cut began with: catches reversals and circles. */
function turned(cut) {
  const pts = cut.points, end = pts[pts.length - 1];
  let i = pts.length - 1;
  while (i > 0 && Math.hypot(end.x - pts[i].x, end.y - pts[i].y) < 24) i--;
  const len = Math.hypot(end.x - pts[i].x, end.y - pts[i].y);
  if (len < 24) return false;
  const dir = { x: (end.x - pts[i].x) / len, y: (end.y - pts[i].y) / len };
  if (!cut.heading) { cut.heading = dir; return false; }
  return Math.acos(clamp(dir.x * cut.heading.x + dir.y * cut.heading.y, -1, 1)) * 180 / Math.PI > cfg.turn;
}
function hit(f, a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, found = [];
  for (const i of items) {
    const u = clamp(((i.x - a.x) * dx + (i.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    if (Math.hypot(i.x - a.x - dx * u, i.y - a.y - dy * u) <= hitRadius(i)) found.push({ i, u });
  }
  found.sort((p, q) => p.u - q.u);           // in the order the finger met them
  for (const { i } of found) {
    if (!items.includes(i)) continue;        // on the home, the first fruit sliced clears the others
    if (i.kind === 'bomb') { explode(i); return; }
    slice(i, Math.atan2(dy, dx), f.cut);
  }
}
const hitRadius = i => i.r * (i.kind === 'bomb' ? tuned('bombArea') : tuned('fruitArea')) / 100;

function slice(i, angle, cut) {
  items.splice(items.indexOf(i), 1);
  cut.hits.push({ x: i.x, y: i.y, r: i.r });
  // the lower half stays on the side that was down: the cashew's nut never swaps ends
  if (Math.cos(angle - i.rot) < 0) angle += Math.PI;
  for (const side of [0, 1]) {
    const s = side ? 1 : -1, nx = -Math.sin(angle) * s, ny = Math.cos(angle) * s;
    halves.push({ kind: i.kind, side, x: i.x, y: i.y, r: i.r, nx, ny, vx: i.vx + nx * 70 * k, vy: i.vy + ny * 50 * k, g: 1215 * H / 844,
      rot: angle + (side ? Math.PI : 0), spin: cfg.calm ? 0 : s * rand(1.4, 2.8), at: clock });
  }
  if (!cfg.calm) for (let n = 0; n < 9; n++) {
    const a = angle + (Math.random() < 0.5 ? 1 : -1) * Math.PI / 2 + rand(-0.9, 0.9), v = rand(120, 380) * k;
    confetti.push({ x: i.x + Math.cos(a) * i.r * 0.7, y: i.y + Math.sin(a) * i.r * 0.7, vx: Math.cos(a) * v + i.vx * 0.5, vy: Math.sin(a) * v + i.vy * 0.3,
      r: rand(2.2, 5) * k, color: ART[i.kind].juice, at: clock });
  }
  play('cut'); buzz(8);
  if (phase === 'home') { startMatch(i.mode, true); return; }
  score++; fruits++; if (mode === 'zen') store.zen++;
}
