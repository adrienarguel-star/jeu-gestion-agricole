var CACHE_NAME = 'jeu-gestion-agricole-v4';
var APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './ui/styles.css',
  './ui/app.js',
  './ui/ecran-decision.js',
  './ui/ecran-consequence.js',
  './ui/ecran-bilan.js',
  './moteur/partie.js',
  './moteur/jauges.js',
  './moteur/aleas.js',
  './moteur/bilan.js',
  './moteur/validation.js',
  './donnees/filieres/test.json',
  './donnees/scenarios/test/index.json',
  './donnees/scenarios/test/test-001.json',
  './donnees/scenarios/test/test-002.json',
  './donnees/scenarios/test/test-003.json',
  './donnees/scenarios/test/test-004.json',
  './donnees/scenarios/test/test-005.json',
  './donnees/aleas/test.json',
  './editeur/index.html',
  './editeur/editeur.js',
  './icon-32.png',
  './icon-180.png',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function (cache) { return cache.addAll(APP_SHELL); })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE_NAME; }).map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

// Hors-ligne d'abord : le jeu doit rester jouable en mode avion, dans un champ sans réseau.
self.addEventListener('fetch', function (event) {
  if (event.request.method !== 'GET') return;
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      var network = fetch(event.request).then(function (res) {
        if (event.request.url.indexOf(self.location.origin) === 0) {
          var resClone = res.clone();
          caches.open(CACHE_NAME).then(function (cache) { cache.put(event.request, resClone); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || network;
    })
  );
});
