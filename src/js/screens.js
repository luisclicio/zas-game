'use strict';
// The screens: home, match, match over, records, pause.

const $ = id => document.getElementById(id);
let view = '';

const say = text => { $('status').textContent = text; };
function showScreen(name) {
  view = name;
  for (const s of document.querySelectorAll('.screen')) s.hidden = s.id !== name;
  if (name === 'match') fillMatch();
}
const number = n => n.toLocaleString('pt-BR');
const MONTHS = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
function dayLabel(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d === 1 ? '1º' : d} de ${MONTHS[m - 1]}` + (y === new Date().getFullYear() ? '' : ' de ' + y);
}

// ---------- home ----------
function goHome() {
  clearTable(); phase = 'home'; paused = false;
  showScreen(store.played ? 'home' : 'first'); fillHome(); placeFruits();
}
function fillHome() {
  $('classicNote').textContent = store.best.classic ? 'Recorde ' + number(store.best.classic) : 'Três vidas';
  $('timedNote').textContent = store.best.timed ? 'Recorde ' + number(store.best.timed) : '60 segundos';
  $('dailyNote').textContent = store.daily.day === today() ? 'Hoje: ' + number(store.daily.best) : dayLabel(today());
}
/** Each mode's fruit sits where the page left room for it. */
function placeFruits() {
  let main = 108;
  items = [...document.querySelectorAll(`#${view} .spot`)].map(el => {
    const s = el.getBoundingClientRect(), m = el.dataset.mode;
    const r = clamp(Math.min(s.width, s.height) / 2 - 12, 20, m === 'classic' ? 108 : Math.min(58, main * 0.75));
    if (m === 'classic') main = r;                 // Classic comes first, and stays the largest
    return { kind: MODES[m].fruit, mode: m, x: s.left + s.width / 2, y: s.top + s.height / 2, vx: 0, vy: 0, g: 900,
      r, rot: -0.2, spin: 0, still: true };
  });
}

// ---------- match ----------
/** The parts of a match that live on the page; the rest is painted. */
function updateMatch() {
  // it waits for the sliced fruit to fall past it
  const rule = clock < ruleUntil && phase === 'play' && halves.every(h => h.y - h.r > H * 0.42 + 125);
  if ($('rule').hidden === rule) $('rule').hidden = !rule;
  if (mode !== 'timed') return;
  const left = Math.ceil(timeLeft() / 1000), text = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  if ($('clock').textContent === text) return;
  $('clock').textContent = text; $('clock').classList.toggle('last', left * 1000 <= LAST_MS);
  if (left * 1000 === LAST_MS) say('10 segundos');
}
function fillMatch() {
  const { name, rule } = MODES[mode];
  $('matchNote').textContent = mode === 'daily' ? dayLabel(day) : store.best[mode] ? 'Recorde ' + number(store.best[mode]) : '';
  $('clock').hidden = mode !== 'timed'; $('clock').textContent = '';
  $('rule').hidden = true; $('ruleName').textContent = name; $('ruleText').textContent = (rule || []).join('\n');
  if (ruleUntil) say([name, ...rule].join('. '));
  $('pauseRestart').hidden = mode === 'zen'; $('pauseLeave').textContent = mode === 'zen' ? 'Terminar' : 'Sair';
  updateMatch();
}

// ---------- match over ----------
let beaten = false;                          // the last match set a record
function showOver({ score, previous, record, fruits, bestCombo }) {
  const daily = mode === 'daily', party = record && !daily;
  $('over').classList.toggle('record', party);
  $('overTitle').textContent = daily ? 'Desafio de hoje' : record ? 'Novo recorde' : mode === 'timed' ? 'Tempo esgotado' : 'Fim de jogo';
  $('overScore').textContent = score; $('overScore').style.setProperty('--digits', Math.max(3, String(score).length));
  $('overLine').textContent = daily ? (record ? 'Seu melhor de hoje' : 'Seu melhor de hoje é ' + number(previous))
    : !record ? (previous ? 'Recorde ' + number(previous) : 'Sem recorde ainda') : previous ? 'O anterior era ' + number(previous) : 'É o primeiro de muitos';
  $('overFruits').textContent = fruits; $('overCombo').textContent = bestCombo; answerShare(); beaten = party;
  showScreen('over'); ribbons = [];
  if (party) { throwRibbons(); play('record'); }
  say(`${$('overTitle').textContent}. ${score} pontos.`);
  $('again').focus({ preventScroll: true });
}

// ---------- records ----------
function showRecords() {
  clearTable(); phase = 'records';
  const { best, when, daily, zen } = store, date = m => (!when[m] ? 'Seu melhor resultado' : when[m] === today() ? 'Hoje' : dayLabel(when[m]));
  const now = daily.day === today();
  const rows = [['classic', best.classic, date('classic')], ['timed', best.timed, date('timed')],
    ['daily', now ? daily.best : null, now ? 'Melhor de hoje' : daily.day ? 'Hoje ainda não' : ''], ['zen', zen, 'Frutas cortadas']];
  const none = !best.classic && !best.timed && !daily.day && !zen;
  $('recordList').hidden = none; $('noRecords').hidden = !none;
  $('recordList').replaceChildren(...rows.map(([m, value, note]) => {
    const row = document.createElement('li'), text = document.createElement('span'), small = document.createElement('small'), out = document.createElement('strong');
    row.innerHTML = pieceSvg(MODES[m].fruit); text.textContent = MODES[m].name; const has = value || (m === 'daily' && now);
    small.textContent = has || (m === 'daily' && note) ? note : 'Ainda não jogado'; out.textContent = has ? number(value) : '';
    text.append(small); row.append(text, out); return row;
  }));
  showScreen('records'); $('records').scrollTop = 0; $('recordsBack').focus({ preventScroll: true });
}

/** With no mode, the last one again. */
function restart(next) { wakeAudio(); clearTable(); startMatch(next, !!next); }

// ---------- pause ----------
function pause() {
  if (phase !== 'play' || paused) return;
  paused = true; save(); fingers.forEach(endCut); fingers.clear(); $('pause').showModal();
}
function resume() { paused = false; resumedAt = performance.now(); wakeAudio(); }
$('pauseButton').addEventListener('click', pause);
$('pause').addEventListener('close', () => {
  const choice = $('pause').returnValue; $('pause').returnValue = '';
  if (choice === 'restart') restart(); else if (choice === 'leave') goHome(); else resume();   // Esc also continues
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); else if (view === 'home') fillHome(); });
addEventListener('keydown', e => { if ((e.key === 'Escape' || e.key === 'p') && phase === 'play' && !paused) { e.preventDefault(); pause(); } else if (e.key === 'Escape' && phase === 'records') goHome(); });
