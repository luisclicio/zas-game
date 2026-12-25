'use strict';
// Installing on the device, and playing without a connection (see sw.js).

let installPrompt = null;                    // the browser's own question, kept until the player asks for it
const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

/** Apple's devices never offer the question, so there the row tells the way. */
function fillInstall() {
  const home = phase === 'home' && !installed();
  $('installButton').hidden = !home || !installPrompt;
  $('installHelp').hidden = !home || !isApple || !location.protocol.startsWith('http');
}
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installPrompt = e; fillInstall(); });
addEventListener('appinstalled', () => { installPrompt = null; fillInstall(); say('Jogo instalado'); });
$('installButton').addEventListener('click', async () => {
  const prompt = installPrompt; installPrompt = null;      // a question can be asked only once
  if (prompt) { prompt.prompt(); await prompt.userChoice; }
  fillInstall();
});

// Only where it is published: while developing, a kept file would hide the changes. ?pwa turns it on for the tests.
if ('serviceWorker' in navigator && (location.protocol === 'https:' || new URLSearchParams(location.search).has('pwa'))) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* it still plays, with a connection */ });
}
