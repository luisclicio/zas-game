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

  followScreen();
}

function openDialog(id) {
  byId(id).showModal();
  followScreen();
}

/** The records and the about page, which have no fruit on the table. */
const isReading = () => game.phase === 'records' || game.phase === 'about';

/** Tells screen readers what the canvas shows. */
function announce(text) {
  byId('status').textContent = text;
}

/** Moves the keyboard's focus without scrolling the page. */
const focusOn = (id) => byId(id).focus({ preventScroll: true });

// A click outside a dialog's sheet closes it. It has to begin there too: the touch that opens the
// pause ends with the dialog already under the finger.
for (const dialog of document.querySelectorAll('dialog')) {
  let beganOutside = false;

  dialog.addEventListener('pointerdown', (event) => {
    beganOutside = event.target === dialog;
  });

  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && beganOutside) {
      dialog.close();
    }

    beganOutside = false;
  });
}
