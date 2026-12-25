'use strict';
// The browser's back button, or the phone's back gesture: one step inside the game, not out of it.
//
// Away from the home there is always one extra entry in the browser's history. Going back uses it
// up, the game takes one step back, and puts another one if it is still away from the home.

let isDroppingEntry = false;

/** The home with nothing open over it, where going back leaves the game. */
function isResting() {
  const isHome = currentScreen === 'home' || currentScreen === 'first';

  return isHome && !document.querySelector('dialog[open]');
}

const hasExtraEntry = () => history.state?.isExtra === true;

/** Runs after every change of screen, and whenever a dialog opens or closes. */
function followScreen() {
  if (isDroppingEntry) {
    return; // it runs again when the entry is gone
  }

  if (!isResting()) {
    if (!hasExtraEntry()) {
      history.pushState({ isExtra: true }, '');
    }

    return;
  }

  if (hasExtraEntry()) {
    dropExtraEntry();

    return;
  }

  applyUpdate();
}

/** Back home by one of the game's own buttons: the extra entry would ask for a second "back". */
function dropExtraEntry() {
  isDroppingEntry = true;
  history.back();

  // in case the browser ignores it
  setTimeout(() => {
    isDroppingEntry = false;
  }, 1000);
}

function goBack() {
  const topDialog = [...document.querySelectorAll('dialog[open]')].at(-1);

  if (topDialog) {
    topDialog.close();
  } else if (game.phase === 'play') {
    pause();
  } else if (game.phase === 'over' || isReading()) {
    goHome();
  }
}

addEventListener('popstate', () => {
  if (isDroppingEntry) {
    isDroppingEntry = false;
  } else if (!hasExtraEntry()) {
    goBack();
  }

  followScreen();
});

// Registered after the other files' own listeners, so the game has already answered the choice.
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('close', followScreen);
}
