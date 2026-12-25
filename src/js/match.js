'use strict';
// The match: its state, throwing, lives, the bomb, and each step of time.

// ---------- state ----------
let W = 0, H = 0, k = 1;
let mode = 'classic', day = '', startedAt = 0, ruleUntil = 0;
let phase = 'home', paused = false, clock = 0, resumedAt = -Infinity, endingAt = 0;
let score = 0, lives = LIVES, fruits = 0, bestCombo = 0, wave = 0, nextWave = 0, tear = null, notice = null, lostAt = -Infinity;
let items = [], halves = [], confetti = [], cuts = [], combos = [], queue = [];
const fingers = new Map();

function clearTable() {
  items = []; halves = []; confetti = []; cuts = []; combos = []; queue = []; tear = null; notice = null;
  fingers.forEach(f => { f.cut = null; });
}
/** From the home the sliced fruit keeps falling and the mode's rule shows; a restart begins at once, with an empty table. */
function startMatch(next = mode, fromHome = false) {
  mode = next; day = today();
  phase = 'play'; paused = false; score = 0; lives = LIVES; fruits = 0; bestCombo = 0; wave = 0; queue = []; items = []; notice = null;
  ruleUntil = fromHome && MODES[mode].rule ? clock + RULE_MS : 0;
  startedAt = nextWave = Math.max(ruleUntil, clock + 900); lostAt = resumedAt = -Infinity;
  store.played++; save(); showScreen('match');
}
const timeLeft = () => clamp(startedAt + MATCH_MS - clock, 0, MATCH_MS);
function endMatch() {
  let previous, record;
  if (mode === 'daily') {
    const again = store.daily.day === day; previous = again ? store.daily.best : 0; record = !again || score >= previous;
    if (record && day >= store.daily.day) store.daily = { day, best: score };
  } else {
    previous = store.best[mode]; record = score > previous;
    if (record) { store.best[mode] = score; store.when[mode] = today(); }
  }
  save(); clearTable(); phase = 'over';
  showOver({ score, previous, record, fruits, bestCombo });
}

// ---------- throwing ----------
/** A throw is drawn whole in newWave, in fractions of the table, so a seed gives the same one on any screen. */
function launch({ kind, lane, speed, low, apex, aim, rot, spin }) {
  const r = RADIUS[kind] * k, v = speed * tuned('pace') / 100, g = 900 * (H / 844) * v * v, x = lane * W;
  // 85% of the pieces keep their top under the printed score at the highest point; Zen has no score to respect
  const ceiling = (mode === 'zen' ? 48 : scoreBottom()) + r + 8, floor = Math.max(ceiling + 40, H * 0.66);
  const top = low ? ceiling + (floor - ceiling) * apex : r + 20 + (ceiling - r - 20) * apex;
  const y = H + r * 1.3, vy = -Math.sqrt(2 * g * (y - top)), flight = -2 * vy / g;
  const target = clamp(W / 2 + (W / 2 - x) * aim, r, W - r);
  items.push({ kind, x, y, vx: (target - x) / flight, vy, g, r, rot, spin: cfg.calm ? 0 : spin });
}
function newWave() {
  wave++;
  const rules = MODES[mode], level = rules.level(wave), roll = mode === 'daily' ? seeded(`${day}#${wave}`) : Math.random;
  const bomb = roll() < (rules.bombs === false ? 0 : PACE.bomb(level)) && !items.some(i => i.kind === 'bomb');
  const count = Math.min(pick(rules.fruits || PACE.fruits(level), roll), MAX_IN_AIR - items.length - (bomb ? 1 : 0)), total = count + (bomb ? 1 : 0);
  const lanes = [...Array(total).keys()], width = 0.76 / total;
  for (let i = total - 1; i > 0; i--) { const j = Math.floor(roll() * (i + 1)); [lanes[i], lanes[j]] = [lanes[j], lanes[i]]; }
  lanes.forEach((n, i) => queue.push({ kind: bomb && i === 0 ? 'bomb' : pick(FRUITS, roll), at: clock + i * rand(80, 200, roll),
    lane: 0.12 + width * (n + rand(0.25, 0.75, roll)), speed: PACE.speed(level), low: roll() < 0.85, apex: roll(), aim: rand(-0.2, 0.9, roll),
    rot: rand(-0.5, 0.5, roll), spin: rand(-1.1, 1.1, roll) }));
  nextWave = clock + PACE.rest(level) * 100 / tuned('pace');
}

// ---------- bomb ----------
function explode(bomb) {
  items.splice(items.indexOf(bomb), 1);
  const minus = mode === 'timed', n = 9, R = (minus ? 46 : 92) * k, rim = [], tongues = [], scraps = [];
  for (let i = 0; i < n; i++) {
    const a = TAU * (i + rand(-0.38, 0.38)) / n, r = R * rand(0.72, 1.12);
    rim.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, a });
  }
  rim.forEach((p, i) => {
    const q = rim[(i + 1) % n], a = (p.a + q.a + (i === n - 1 ? TAU : 0)) / 2 + rand(-0.16, 0.16), r = R * (i % 3 ? rand(1.08, 1.3) : rand(1.35, 1.7));
    tongues.push([p, { x: Math.cos(a) * r, y: Math.sin(a) * r }, q]);
  });
  for (let i = 0; i < (minus ? 0 : 7); i++) {
    const a = TAU * (i + 0.4) / 7, r = R * rand(1.6, 1.85);
    scraps.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, s: R * rand(0.05, 0.1), rot: rand(0, 3) });
  }
  tear = { x: bomb.x, y: bomb.y, rim, tongues, scraps, minus, at: performance.now() };
  if (minus) { score = Math.max(0, score - BOMB_COST); tear.mendAt = tear.at + TEAR_MS + HOLD_MS; say('Menos 10 pontos'); }   // the clock does not stop
  else { phase = 'tear'; loseLife(bomb.x); }
  fingers.forEach(f => { if (f.cut) f.cut.done = true; f.cut = null; });
  play('tear'); buzz([30, 40, 60]);
}

// ---------- lives ----------
/** A missed fruit and a sliced bomb cost the same: one life. */
function loseLife(x) {
  lives--; lostAt = performance.now();
  if (lives > 0) { notice = { x: clamp(x, 98, W - 98), at: clock, text: lives === 1 ? 'Última vida' : 'Menos uma vida' }; say(notice.text); }
}
function missed(i) {
  loseLife(i.x); play('miss'); buzz(25);
  if (lives === 0) finish();
}
/** The last fruits fall before the result comes. */
function finish() { fingers.forEach(endCut); phase = 'ending'; endingAt = clock; queue = []; }

// ---------- step ----------
function step(dt, now) {
  fingers.forEach(f => { if (f.cut && now - f.moved > cfg.stop) endCut(f); });
  if (phase === 'tear') {                    // the world stops; the slit stays open up to the bomb
    if (now - tear.at <= TEAR_MS + HOLD_MS) return;
    if (lives === 0) { endMatch(); return; }
    phase = 'play'; resumedAt = tear.mendAt = now; nextWave = Math.max(nextWave, clock + 900);   // the table mends and the match goes on
  }
  if (tear && now - tear.mendAt > MEND_MS) tear = null;
  dt *= clamp(0.15 + 0.85 * (now - resumedAt) / RESUME_MS, 0, 1);  // a pause ends gently, with fruit still in the air
  clock += dt * 1000;
  if (phase === 'play') {
    if (mode === 'timed' && timeLeft() <= 0) { finish(); return; }
    // the daily wave waits for an empty table, so what comes next never depends on the player
    if (clock >= nextWave && !queue.length && items.length <= (mode === 'daily' ? 0 : 1)) newWave();
    queue = queue.filter(q => { if (clock < q.at) return true; launch(q); return false; });
  }
  const fall = (o, g) => { o.vy += g * dt; o.x += o.vx * dt; o.y += o.vy * dt; };
  for (const i of items) if (!i.still) { fall(i, i.g); i.rot += i.spin * dt; }
  for (const h of halves) { fall(h, h.g); if (clock - h.at > 120) h.rot += h.spin * dt; }
  for (const c of confetti) fall(c, 900);
  const gone = items.filter(i => !i.still && i.vy > 0 && i.y > H + i.r);
  items = items.filter(i => !gone.includes(i));
  for (const i of gone) if (i.kind !== 'bomb' && phase === 'play' && MODES[mode].lives) missed(i);
  halves = halves.filter(h => h.y < H + h.r * 2 && !(cfg.calm && clock - h.at > 450));
  confetti = confetti.filter(c => clock - c.at < 450);
  cuts = cuts.filter(c => !c.done || clock - c.points[c.points.length - 1].at < cfg.slitMs);
  combos = combos.filter(c => clock - c.at < COMBO_MS);
  if (notice && clock - notice.at > NOTICE_MS) notice = null;
  if (phase === 'ending' && clock - endingAt > ENDING_MS) endMatch();
}
