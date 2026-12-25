'use strict';
// The parts of a match that live on the page: the record, the clock and the mode's rule.
// The score, the lives and the fruit are painted (see match/draw.js).

function fillMatchScreen() {
  const { mode } = game;
  const { name, rule = [] } = MODES[mode];
  const best = store.best[mode];
  const record = best ? `Recorde ${formatNumber(best)}` : '';

  byId('matchNote').textContent = mode === 'daily' ? formatDay(game.day) : record;
  byId('clock').hidden = mode !== 'timed';
  byId('clock').textContent = '';
  byId('rule').hidden = true;
  byId('ruleName').textContent = name;
  byId('ruleText').textContent = rule.join('\n');

  if (game.ruleUntil) {
    announce([name, ...rule].join('. '));
  }

  // Zen has nothing to restart
  byId('pauseRestart').hidden = mode === 'zen';
  byId('pauseLeave').textContent = mode === 'zen' ? 'Terminar' : 'Sair';
  updateMatchScreen();
}

/** Runs in every frame, so it touches the page only when something changed. */
function updateMatchScreen() {
  const isRuleHidden = !showsRule();

  if (byId('rule').hidden !== isRuleHidden) {
    byId('rule').hidden = isRuleHidden;
  }

  if (game.mode === 'timed') {
    updateClock();
  }
}

/** The rule waits for the fruit sliced on the home to fall past its place. */
function showsRule() {
  if (game.phase !== 'play' || game.clock >= game.ruleUntil) {
    return false;
  }

  const ruleBottom = table.height * 0.42 + 125;

  return table.halves.every((half) => half.y - half.radius > ruleBottom);
}

function updateClock() {
  const secondsLeft = Math.ceil(timeLeft() / 1000);
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, '0');
  const text = `${minutes}:${seconds}`;

  const clock = byId('clock');

  if (clock.textContent === text) {
    return;
  }

  clock.textContent = text;
  clock.classList.toggle('last', secondsLeft * 1000 <= LAST_SECONDS_MS);

  if (secondsLeft * 1000 === LAST_SECONDS_MS) {
    announce('10 segundos');
  }
}
