'use strict';
// The pause: by button, by key, or by itself when the player leaves the page.

function pause() {
  if (game.phase !== 'play' || game.paused) {
    return;
  }

  game.paused = true;
  saveStore();
  fingers.forEach(endCut);
  fingers.clear();
  openDialog('pause');
}

function resume() {
  game.paused = false;
  game.resumedAt = performance.now();
  wakeAudio();
}

// At the touch, since a finger that slips a little makes no click. The click is for the keyboard.
byId('pauseButton').addEventListener('pointerdown', pause);
byId('pauseButton').addEventListener('click', pause);

// The buttons close the dialog with their value; Esc closes it with none, which also continues.
byId('pause').addEventListener('close', () => {
  const choice = byId('pause').returnValue;

  byId('pause').returnValue = '';

  if (choice === 'restart') {
    restart();
  } else if (choice === 'leave') {
    goHome();
  } else {
    resume();
  }
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    pause();
  } else if (currentScreen === 'home') {
    fillHomeNotes();
  } // the day may have changed
});

addEventListener('keydown', (event) => {
  const isEscape = event.key === 'Escape';

  if ((isEscape || event.key === 'p') && game.phase === 'play' && !game.paused) {
    event.preventDefault(); // or the same Esc would close the pause it opens
    pause();
  } else if (isEscape && isReading()) {
    goHome();
  }
});
