'use strict';
// Small helpers, and what stays on the device: records and settings.

const TAU = Math.PI * 2;
const rand = (a, b, roll = Math.random) => a + roll() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (list, roll = Math.random) => list[Math.floor(roll() * list.length)];
/** The same text always gives the same numbers, on any device. */
function seeded(text) {
  let a = 2166136261;
  for (const c of text) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
  return () => {                              // mulberry32
    a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function today() {
  const d = new Date(), two = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
}

const NO_RECORDS = () => ({ best: { classic: 0, timed: 0 }, when: {}, daily: { day: '', best: 0 }, zen: 0 });   // zen: fruits sliced, ever
const store = { ...NO_RECORDS(), played: 0, advanced: {}, sound: true, vibration: true, calm: matchMedia('(prefers-reduced-motion: reduce)').matches };
try { Object.assign(store, JSON.parse(localStorage.getItem('zas') || '{}')); } catch { /* no storage: this visit only */ }
if (typeof store.best === 'number') store.best = { classic: store.best, timed: 0 };   // before the other modes existed
const save = () => { try { localStorage.setItem('zas', JSON.stringify(store)); } catch { /* no storage */ } };
/** What the match reads: the player's settings, plus the advanced ones over their defaults. */
const cfg = Object.create(store);
function applyAdvanced() {
  const saved = store.advanced || {};
  for (const [key, , min, max, , value] of ADVANCED) cfg[key] = Number.isFinite(saved[key]) ? clamp(saved[key], min, max) : value;
  cfg.hitAreas = saved.hitAreas === true;
}
applyAdvanced();
/** The daily challenge is the same for everyone, so speed and hit areas stay at their defaults there. */
const FAIR = Object.fromEntries(ADVANCED.filter(a => ['pace', 'fruitArea', 'bombArea'].includes(a[0])).map(a => [a[0], a[5]]));
const tuned = key => (mode === 'daily' && phase !== 'home' ? FAIR[key] : cfg[key]);
