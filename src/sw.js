'use strict';
// Keeps the whole game on the device, so it opens without a connection.
//
// Each version has its own cache, filled whole before it is used: files of two versions never mix.
// Publishing writes the commit into VERSION, and that is what makes browsers fetch the new files.

const VERSION = 'dev';
const CACHE_PREFIX = 'zas-'; // other sites on the same address have caches too
const CACHE_NAME = CACHE_PREFIX + VERSION;

/** Every file of the game has to be here, except the banner, which only links use; tests/offline.sh checks it. */
const FILES = [
  './',
  'style.css',
  'manifest.webmanifest',
  'icon.svg',
  'icons/192.png',
  'icons/512.png',
  'icons/apple.png',
  'icons/maskable.png',
  'fonts/Fredoka.ttf',
  'js/art.js',
  'js/config.js',
  'js/helpers.js',
  'js/match/state.js',
  'js/store.js',
  'js/sound.js',
  'js/canvas.js',
  'js/screens/screens.js',
  'js/screens/home.js',
  'js/screens/match-screen.js',
  'js/screens/pause.js',
  'js/screens/share-card.js',
  'js/screens/share.js',
  'js/screens/result.js',
  'js/screens/records.js',
  'js/screens/about.js',
  'js/screens/settings.js',
  'js/match/waves.js',
  'js/match/bomb.js',
  'js/match/gesture.js',
  'js/match/match.js',
  'js/match/draw.js',
  'js/install.js',
  'js/navigation.js',
  'js/main.js',
];

async function fillCache() {
  const cache = await caches.open(CACHE_NAME);

  // "reload" goes past the browser's own cache, which could hold an older file
  await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
  await self.skipWaiting();
}

async function deleteOldCaches() {
  const names = await caches.keys();
  const isOld = (name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME;

  await Promise.all(names.filter(isOld).map((name) => caches.delete(name)));
}

async function answer(request) {
  const cache = await caches.open(CACHE_NAME);
  const wanted = request.mode === 'navigate' ? './' : request;
  const kept = await cache.match(wanted, { ignoreSearch: true });

  return kept || fetch(request);
}

self.addEventListener('install', (event) => event.waitUntil(fillCache()));
self.addEventListener('activate', (event) => event.waitUntil(deleteOldCaches()));

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const isFromHere = new URL(request.url).origin === location.origin;

  if (request.method === 'GET' && isFromHere) {
    event.respondWith(answer(request));
  }
});
