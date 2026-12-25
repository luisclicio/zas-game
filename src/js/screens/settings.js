'use strict';
// The settings, the advanced ones, and erasing the records. Every change counts at once.

function openSettings() {
  byId('eraseButton').hidden = game.phase !== 'home'; // never in the middle of a match
  updateInstallRow();
  byId('settings').showModal();
}

byId('settingsButton').addEventListener('click', openSettings);
byId('pauseSettings').addEventListener('click', openSettings);

for (const key of ['sound', 'vibration', 'calm']) {
  const toggle = byId(key);

  toggle.checked = store[key];

  toggle.addEventListener('change', () => {
    store[key] = toggle.checked;
    saveStore();
  });
}

// ---------- advanced ----------

function changeAdvanced(changes) {
  store.advanced = changes;
  applyAdvancedSettings();
  saveStore();
}

const setAdvanced = (key, value) => changeAdvanced({ ...store.advanced, [key]: value });

function fillAdvanced() {
  byId('fields').replaceChildren(...ADVANCED_SETTINGS.map(createSlider));
  byId('hitAreas').checked = settings.hitAreas;
}

function createSlider({ key, label, min, max, step, unit }) {
  const name = document.createElement('span');

  name.textContent = label;
  const output = document.createElement('output');
  const input = document.createElement('input');

  Object.assign(input, { type: 'range', id: key, min, max, step, value: settings[key] });

  const showValue = () => {
    const text = input.value + unit;
    const filled = ((input.value - min) / (max - min)) * 100;

    output.textContent = text;
    input.setAttribute('aria-valuetext', text);
    input.style.setProperty('--fill', `${filled}%`);
  };

  input.addEventListener('input', () => {
    setAdvanced(key, Number(input.value));
    showValue();
  });

  showValue();

  const field = document.createElement('label');

  field.className = 'field';
  field.append(name, output, input);

  return field;
}

byId('advancedButton').addEventListener('click', () => {
  fillAdvanced();
  byId('advanced').showModal();
  byId('advanced').scrollTop = 0;
});

byId('hitAreas').addEventListener('change', (event) => {
  setAdvanced('hitAreas', event.target.checked);
});

byId('resetAdvanced').addEventListener('click', () => {
  changeAdvanced({});
  fillAdvanced();
  announce('Valores padrão');
});

// ---------- erasing the records ----------

byId('eraseButton').addEventListener('click', () => byId('erase').showModal());

byId('erase').addEventListener('close', () => {
  const isConfirmed = byId('erase').returnValue === 'erase';

  byId('erase').returnValue = '';

  if (!isConfirmed) {
    return;
  }

  Object.assign(store, emptyRecords());
  saveStore();
  byId('settings').close();
  goHome();
  announce('Recordes apagados');
});
