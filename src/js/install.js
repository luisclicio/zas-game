'use strict';
// Installing the game on the device, and turning on the offline copy (see sw.js).

let installPrompt = null; // the browser's own question, kept until the player asks for it

const isWebPage = location.protocol.startsWith('http'); // and not a file opened from the disk

const isAppleTouchDevice =
  /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1); // an iPad says it is a Mac

function isInstalled() {
  return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
}

/**
 * Shows the button where the browser can install.
 * Apple's devices cannot ask, so there a text tells the way.
 */
function updateInstallRow() {
  const canOffer = game.phase === 'home' && !isInstalled();

  byId('installButton').hidden = !(canOffer && installPrompt);
  byId('installHelp').hidden = !(canOffer && isAppleTouchDevice && isWebPage);
}

addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  installPrompt = event;
  updateInstallRow();
});

addEventListener('appinstalled', () => {
  installPrompt = null;
  updateInstallRow();
  announce('Jogo instalado');
});

byId('installButton').addEventListener('click', async () => {
  const prompt = installPrompt;

  installPrompt = null; // a question can be asked only once

  if (prompt) {
    prompt.prompt();
    await prompt.userChoice;
  }

  updateInstallRow();
});

/**
 * The offline copy is used only where the game is published: while developing, it would hide the
 * changes. The tests turn it on with ?pwa in the address.
 */
function registerOfflineCopy() {
  const isWanted =
    location.protocol === 'https:' || new URLSearchParams(location.search).has('pwa');

  if (!isWanted || !('serviceWorker' in navigator)) {
    return;
  }

  navigator.serviceWorker.register('sw.js').catch(() => {
    // the game still plays, with a connection
  });
}

registerOfflineCopy();
