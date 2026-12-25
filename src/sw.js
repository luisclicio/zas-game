'use strict';
// Keeps the whole game on the device, so it opens without a connection.
// Each version has its own cache, filled whole before it is used: files of two versions never mix.
// Publishing writes the commit into VERSION, and that is what makes browsers fetch the new files.

const VERSION = 'dev';
const PREFIX = 'zas-', CACHE = PREFIX + VERSION;    // other sites on the same address have caches too
const FILES = ['./', 'style.css', 'manifest.webmanifest', 'icon.svg', 'icons/192.png', 'icons/512.png', 'icons/maskable.png', 'icons/apple.png', 'fonts/Fredoka.ttf',
  ...['art', 'config', 'store', 'match', 'gesture', 'sound', 'draw', 'share', 'screens', 'settings', 'install', 'main'].map(name => `js/${name}.js`)];

self.addEventListener('install', e => {
  // "reload" goes past the browser's own cache, which could hold an older file
  e.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES.map(file => new Request(file, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(names => Promise.all(names.filter(name => name.startsWith(PREFIX) && name !== CACHE).map(name => caches.delete(name)))));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const wanted = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(CACHE).then(cache => cache.match(wanted, { ignoreSearch: true })).then(found => found || fetch(e.request)));
});
