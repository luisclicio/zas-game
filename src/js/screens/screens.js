'use strict';
// What every screen uses. The screens are the <main> elements of index.html, one visible at a time.

let currentScreen = '';

function showScreen(id) {
  currentScreen = id;

  for (const screen of document.querySelectorAll('.screen')) {
    screen.hidden = screen.id !== id;
  }

  if (id === 'match') {
    fillMatchScreen();
  }
}

/** The records and the about page, which have no fruit on the table. */
const isReading = () => game.phase === 'records' || game.phase === 'about';

/** Tells screen readers what the canvas shows. */
function announce(text) {
  byId('status').textContent = text;
}

/** Moves the keyboard's focus without scrolling the page. */
const focusOn = (id) => byId(id).focus({ preventScroll: true });

// A click outside a dialog's sheet closes it.
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) {
      dialog.close();
    }
  });
}
