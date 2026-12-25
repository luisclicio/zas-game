'use strict';
// What stays on the device: the records and the settings.

const STORAGE_KEY = 'zas';

const emptyRecords = () => ({
  best: { classic: 0, timed: 0 },
  when: {}, // the day of each best
  daily: { day: '', best: 0 },
  zen: 0, // fruits sliced, ever
});

const store = {
  ...emptyRecords(),
  played: 0, // matches started
  sound: true,
  vibration: true,
  calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
  advanced: {}, // only what the player changed
};

function loadStore() {
  try {
    Object.assign(store, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
  } catch {
    // no storage, or a broken one: the game starts from zero
  }

  // the first versions had a single record, the Classic one
  if (typeof store.best === 'number') {
    store.best = { classic: store.best, timed: 0 };
  }
}

function saveStore() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // no storage: the records last for this visit only
  }
}

/** The settings in use: those of the store, plus every advanced one, changed or not. */
const settings = Object.create(store);

function applyAdvancedSettings() {
  const changed = store.advanced || {};

  for (const { key, min, max, initial } of ADVANCED_SETTINGS) {
    settings[key] = Number.isFinite(changed[key]) ? clamp(changed[key], min, max) : initial;
  }

  settings.hitAreas = changed.hitAreas === true;
}

loadStore();
applyAdvancedSettings();

const FAIR_VALUES = Object.fromEntries(
  ADVANCED_SETTINGS.filter(({ fair }) => fair).map(({ key, initial }) => [key, initial]),
);

/** A setting that changes the difficulty: the daily challenge has to be the same for everyone. */
function difficultySetting(key) {
  const isFairMatch = game.mode === 'daily' && game.phase !== 'home';

  return isFairMatch ? FAIR_VALUES[key] : settings[key];
}
