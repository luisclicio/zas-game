'use strict';
// Everything painted on the table.

const canvas = document.getElementById('table');
let ctx = canvas.getContext('2d'), dpr = 1;      // ctx is swapped only while drawCard paints

for (const art of Object.values(ART))
  for (const shapes of [art.whole, ...(art.halves || [])])
    for (const s of shapes) s.path = new Path2D(s.d);

/** Fits the canvas to the window; pieces in the air keep their place when a phone turns. */
function measure() {
  const old = { W, H, k };
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  k = clamp(Math.min(W / 390, H / 700), 0.75, 1.4);
  if (!old.W) return;
  const sx = W / old.W, sy = H / old.H;
  for (const o of [...items, ...halves, ...confetti]) { o.x *= sx; o.vx *= sx; o.y *= sy; o.vy *= sy; o.r *= k / old.k; if (o.g) o.g *= sy; }
}
function scoreBox() {
  const wide = W >= 700, size = Math.min(wide ? 240 : 180, W * 0.46, H * 0.32);
  return { size, y: Math.max(H * (wide ? 0.23 : 0.22), size * 0.5 + 40) };
}
const scoreBottom = () => { const b = scoreBox(); return b.y + b.size * 0.38; };

function drawPiece(shapes, x, y, r, rot) {
  const off = clamp(r * 0.13, 1.5, 9), scale = r / 100;
  const at = (dx, dy, paint) => { ctx.save(); ctx.translate(x + dx, y + dy); ctx.rotate(rot); ctx.scale(scale, scale); paint(); ctx.restore(); };
  at(off * 0.4, off, () => { ctx.fillStyle = COLOR.shade; for (const s of shapes) if (s.shadow) ctx.fill(s.path); });
  at(0, 0, () => {
    ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = 8;
    for (const s of shapes) if (s.line) { ctx.strokeStyle = s.color; ctx.stroke(s.path); } else { ctx.fillStyle = s.color; ctx.fill(s.path); }
  });
}
/** A piece as a small picture for the page, from the same art. */
function pieceSvg(kind) {
  const shapes = ART[kind].whole, path = (s, fill) => (s.line ? `<path d="${s.d}" fill="none" stroke="${s.color}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>` : `<path d="${s.d}" fill="${fill || s.color}"/>`);
  return `<svg viewBox="-124 -124 248 248" aria-hidden="true"><g transform="translate(5 13) rotate(-12)">${shapes.filter(s => s.shadow).map(s => path(s, COLOR.shade)).join('')}</g><g transform="rotate(-12)">${shapes.map(s => path(s)).join('')}</g></svg>`;
}
/** Each point has its own age: it opens in 30 ms and closes by itself, so the slit heals from its origin. */
function drawSlit(cut) {
  const pts = cut.points.filter(p => clock - p.at < cfg.slitMs), n = pts.length;
  let total = 0, walked = 0;
  for (let i = 1; i < n; i++) total += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
  if (total < 12) return;
  const edge = pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    if (i) walked += Math.hypot(p.x - a.x, p.y - a.y);
    let nx = -(b.y - a.y) / len, ny = (b.x - a.x) / len;
    if (ny < 0 || (ny === 0 && nx < 0)) { nx = -nx; ny = -ny; }   // the lip that rises is the lower one
    const age = clock - p.at, open = clamp(0.4 + age / 50, 0, 1), close = 1 - clamp((age - 120) / (cfg.slitMs - 120), 0, 1) ** 1.6;
    const size = k * open * close * Math.min(1, walked / 60, (total - walked) / 36);
    return { x: p.x, y: p.y, nx, ny, w: 5.5 * size, lift: clamp(2 + p.v / 1500, 2, 4) * size };
  });
  const band = (from, to, color, dy = 0) => {
    ctx.beginPath();
    edge.forEach(p => ctx.lineTo(p.x + p.nx * from(p), p.y + p.ny * from(p) + dy));
    for (let i = n - 1; i >= 0; i--) { const p = edge[i]; ctx.lineTo(p.x + p.nx * to(p), p.y + p.ny * to(p) + dy); }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  };
  band(() => 0, p => p.w * 0.5 + p.lift * 2, COLOR.shade, 2 * k);
  band(() => 0, p => p.w * 0.5 + p.lift * 1.3, COLOR.surface);
  band(p => -p.w * 0.7, p => p.w * 0.5, COLOR.slit);
}
function trace(pts, dx = 0, dy = 0) { ctx.beginPath(); for (const p of pts) ctx.lineTo(p.x + dx, p.y + dy); ctx.closePath(); }
function drawTear(now) {
  const u = clamp((now - tear.at) / TEAR_MS, 0, 1), scale = cfg.calm ? 1 : 1 - 0.85 * (1 - u) ** 3;
  const mend = tear.mendAt ? 1 - clamp((now - tear.mendAt) / MEND_MS, 0, 1) ** 2 : 1;
  if (!mend || (cfg.calm && now > tear.mendAt)) return;
  ctx.save(); ctx.translate(tear.x, tear.y); ctx.scale(scale * mend, scale * mend);
  ctx.fillStyle = COLOR.shade; for (const t of tear.tongues) { trace(t, 3 * k, 8 * k); ctx.fill(); }
  ctx.fillStyle = COLOR.ink; trace(tear.rim); ctx.fill();
  for (const s of tear.scraps) { ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(s.rot); ctx.fillRect(-s.s, -s.s, s.s * 2, s.s * 1.7); ctx.restore(); }
  ctx.fillStyle = COLOR.surface; ctx.strokeStyle = COLOR.border; ctx.lineWidth = 1;
  for (const t of tear.tongues) { trace(t); ctx.fill(); ctx.stroke(); }
  if (tear.minus) write('−' + BOMB_COST, 0, 2 * k, 26 * k, 600, COLOR.surface);
  ctx.restore();
}
function write(text, x, y, size, weight, color) {
  ctx.font = `${weight} ${size}px Fredoka, system-ui, sans-serif`; ctx.fillStyle = color;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y);
}
function drawLives() {
  const bar = document.querySelector('#match header').getBoundingClientRect(), y = bar.top + bar.height / 2, r = 10 * Math.min(k, 1.3);
  for (let i = 0; i < LIVES; i++) {
    const x = W / 2 + (i - 1) * r * 3.2 + (W < 700 ? 14 : 0);
    if (i < lives) { drawPiece(ART.orange.whole, x, y, r, 0); continue; }
    const pop = cfg.calm || i !== lives ? 0 : 1 - clamp((performance.now() - lostAt) / 400, 0, 1);
    ctx.beginPath(); ctx.arc(x, y, r * (0.9 + pop * 0.8), 0, TAU); ctx.strokeStyle = '#B9A88E'; ctx.lineWidth = 2; ctx.stroke();
  }
}
function drawNotice() {
  const y = H - 118 - 14 * k;
  ctx.beginPath(); ctx.roundRect(notice.x - 82, y - 23, 164, 46, 23); ctx.fillStyle = COLOR.ink; ctx.fill();
  write(notice.text, notice.x, y + 1, 18, 500, COLOR.surface);
}
/** The gesture to learn, as perforated paper. */
function drawGuide(m) {
  for (let i = 0; i <= 12; i++) {
    const u = i / 6 - 1; ctx.beginPath(); ctx.arc(m.x + u * m.r * 1.6, m.y - u * m.r * 0.7, 4.5, 0, TAU);
    ctx.fillStyle = COLOR.surface; ctx.strokeStyle = COLOR.ink; ctx.lineWidth = 1.5; ctx.fill(); ctx.stroke();
  }
}
function drawLeftovers() {
  const spot = document.getElementById('leftovers').getBoundingClientRect(), cy = spot.top + spot.height / 2;
  const list = W >= 700 && H >= 600
    ? [['watermelon', 0.14, H * 0.72, 74, -28], ['orange', 0.23, H * 0.84, 50, 160], ['passionfruit', 0.86, H * 0.7, 58, 24], ['watermelon', 0.78, H * 0.86, 64, 195]]
    : spot.height < 90 ? [] : [['watermelon', 0.23, cy, 50, -22], ['orange', 0.47, cy + 24, 38, 168], ['passionfruit', 0.66, cy, 34, 14], ['orange', 0.85, cy + 18, 36, -30]];
  for (const [kind, x, y, r, deg] of list) drawPiece(ART[kind].halves[0], x * W, y, r, deg * Math.PI / 180);
}
const RECORD_COLORS = ['#E4574C', '#F3A13C', '#8DB03F', '#7B4A94', '#EDB52F'];
let ribbons = [];
function throwRibbons() {
  ribbons = cfg.calm ? [] : Array.from({ length: Math.round(clamp(W / 14, 26, 70)) }, (_, i) =>
    ({ x: rand(0, W), y: rand(-H * 0.6, -10), v: rand(110, 210), sway: rand(0, TAU), rot: rand(0, TAU), color: RECORD_COLORS[i % 5] }));
}
function drawRibbons(dt) {
  for (const r of ribbons) {
    r.y += r.v * dt; r.sway += dt * 2; r.rot += dt * 2;
    ctx.save(); ctx.translate(r.x + Math.sin(r.sway) * 14, r.y); ctx.rotate(r.rot); ctx.fillStyle = r.color; ctx.fillRect(-8, -4, 16, 8); ctx.restore();
  }
  ribbons = ribbons.filter(r => r.y < H + 20);
}

function draw(now, dt) {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = COLOR.page; ctx.fillRect(0, 0, W, H);
  if (phase === 'over') { drawLeftovers(); drawRibbons(dt); return; }
  if (phase === 'records') return;
  const playing = phase !== 'home';
  if (playing && mode !== 'zen') {
    const box = scoreBox(), text = String(score), size = box.size * Math.min(1, 3 / text.length);
    write(text, W / 2, box.y + size * 0.04, size, 600, COLOR.print);
  }
  cuts.forEach(drawSlit);
  if (tear) drawTear(now);
  for (const h of halves) {
    const u = clamp((clock - h.at - 10) / 110, 0, 1), apart = cfg.gap * k * (1 - (1 - u) ** 2);
    drawPiece(ART[h.kind].halves[h.side], h.x + h.nx * apart, h.y + h.ny * apart, h.r, h.rot);
  }
  for (const i of items) {
    drawPiece(ART[i.kind].whole, i.x, i.y, i.r, i.rot);
    if (cfg.hitAreas) { ctx.beginPath(); ctx.arc(i.x, i.y, hitRadius(i), 0, TAU); ctx.strokeStyle = i.kind === 'bomb' ? '#F29A7D' : COLOR.green; ctx.lineWidth = 2; ctx.stroke(); }
  }
  for (const c of confetti) { ctx.beginPath(); ctx.arc(c.x, c.y, c.r * (1 - (clock - c.at) / 450), 0, TAU); ctx.fillStyle = c.color; ctx.fill(); }
  for (const c of combos) {
    const pulse = cfg.calm ? 1 : 1.15 - 0.15 * clamp((clock - c.at) / 120, 0, 1);
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(pulse, pulse);
    write('+' + c.n, 0, -8 * k, 34 * k, 600, COLOR.ink); write(c.n + ' frutas', 0, 18 * k, 14 * k, 500, COLOR.dim); ctx.restore();
  }
  if (playing) { if (MODES[mode].lives) drawLives(); if (notice) drawNotice(); return; }
  if (items[0] && view === 'first') {
    drawGuide(items[0]);
    const s = document.getElementById('bombSpot').getBoundingClientRect(); drawPiece(ART.bomb.whole, s.left + s.width / 2, s.top + s.height * 0.6, s.height * 0.34, 0.17);
  }
}
