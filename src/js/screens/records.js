'use strict';
// The records of the four modes.

function showRecords() {
  clearTable();
  game.phase = 'records';

  const { best, daily, zen } = store;
  const isEmpty = !best.classic && !best.timed && !daily.day && !zen;

  byId('noRecords').hidden = !isEmpty;
  byId('recordList').hidden = isEmpty;
  byId('recordList').replaceChildren(...listRecords().map(createRecordRow));

  showScreen('records');
  byId('records').scrollTop = 0;
  focusOn('recordsBack');
}

/** A record with no value yet has only its note. */
function listRecords() {
  const { best, daily, zen } = store;
  const notPlayed = 'Ainda não jogado';

  const bestOf = (mode) => ({
    mode,
    value: best[mode] || null,
    note: best[mode] ? recordDay(mode) : notPlayed,
  });

  const dailyRecord = () => {
    if (daily.day === today()) {
      return { mode: 'daily', value: daily.best, note: 'Melhor de hoje' };
    }

    return { mode: 'daily', value: null, note: daily.day ? 'Hoje ainda não' : notPlayed };
  };

  return [
    bestOf('classic'),
    bestOf('timed'),
    dailyRecord(),
    { mode: 'zen', value: zen || null, note: zen ? 'Frutas cortadas' : notPlayed },
  ];
}

function recordDay(mode) {
  const day = store.when[mode];

  if (!day) {
    return 'Seu melhor resultado';
  } // from before the day was kept

  return day === today() ? 'Hoje' : formatDay(day);
}

function createRecordRow({ mode, value, note }) {
  const row = document.createElement('li');

  row.innerHTML = `${pieceSvg(MODES[mode].fruit)}<span></span><strong></strong>`;

  const noteElement = document.createElement('small');

  noteElement.textContent = note;
  row.querySelector('span').append(MODES[mode].name, noteElement);
  row.querySelector('strong').textContent = value === null ? '' : formatNumber(value);

  return row;
}

byId('recordsButton').addEventListener('click', showRecords);
byId('recordsBack').addEventListener('click', goHome);
byId('recordsPlay').addEventListener('click', () => restart('classic'));
