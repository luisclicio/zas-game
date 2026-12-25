'use strict';
// Settings, advanced settings and erasing the records.

function openSettings() {
  $('eraseButton').hidden = phase !== 'home';   // never in the middle of a match
  fillInstall();
  $('settings').showModal();
}
$('settingsButton').addEventListener('click', openSettings);
$('pauseSettings').addEventListener('click', openSettings);
for (const key of ['sound', 'vibration', 'calm']) {
  $(key).checked = store[key];
  $(key).addEventListener('change', e => { store[key] = e.target.checked; save(); });
}
// Advanced: each change counts at once and stays on the device.
function setAdvanced(key, value) { store.advanced = { ...store.advanced, [key]: value }; applyAdvanced(); save(); }
function fillAdvanced() {
  $('fields').replaceChildren(...ADVANCED.map(([key, name, min, max, step, , unit]) => {
    const label = document.createElement('label'), text = document.createElement('span'), out = document.createElement('output'), input = document.createElement('input');
    label.className = 'field'; text.textContent = name; Object.assign(input, { type: 'range', id: key, min, max, step, value: cfg[key] });
    const show = () => { out.textContent = input.value + unit; input.setAttribute('aria-valuetext', out.textContent); input.style.setProperty('--fill', (input.value - min) / (max - min) * 100 + '%'); };
    input.addEventListener('input', () => { setAdvanced(key, +input.value); show(); }); show();
    label.append(text, out, input); return label;
  }));
  $('hitAreas').checked = cfg.hitAreas;
}
$('hitAreas').addEventListener('change', e => setAdvanced('hitAreas', e.target.checked));
$('advancedButton').addEventListener('click', () => { fillAdvanced(); $('advanced').showModal(); $('advanced').scrollTop = 0; });
$('resetAdvanced').addEventListener('click', () => { store.advanced = {}; applyAdvanced(); save(); fillAdvanced(); say('Valores padrão'); });
$('eraseButton').addEventListener('click', () => $('erase').showModal());
$('erase').addEventListener('close', () => {
  if ($('erase').returnValue === 'erase') { Object.assign(store, NO_RECORDS()); save(); $('settings').close(); goHome(); say('Recordes apagados'); }
  $('erase').returnValue = '';
});
