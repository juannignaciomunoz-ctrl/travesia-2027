// sw.js — funciona sin conexión. Subir VERSION en cada publicación para renovar la caché.
const VERSION = 'travesia-v1.4.0';
const ARCHIVOS = [
  './', './index.html', './manifest.webmanifest', './css/app.css',
  './js/app.js', './js/logic.js', './js/datos.js', './js/db.js', './js/expedicion.js', './js/contenido.js', './js/retos.js', './js/montana.js', './js/cartas.js', './js/repaso.js', './js/observatorio.js', './fonts/fuentes.css', './fonts/Antonio-500.woff2', './fonts/Antonio-700.woff2', './fonts/IBMPlexSansCondensed-400.woff2', './fonts/IBMPlexSansCondensed-600.woff2', './fonts/ShareTechMono-400.woff2', './js/escena3d.js', './js/vendor/three.module.min.js', './assets/flora/flora.json', './assets/flora/flora.bin', './assets/flora/Hojas_Mascara.png', './assets/flora/Leaves_NormalTree_C.png', './assets/flora/Leaves.png', './assets/flora/Grass.png', './assets/flora/Rocks_Diffuse.png', './assets/flora/PathRocks_Diffuse.png', './assets/flora/Flowers.png',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero la caché; si no está, la red (y se guarda para la próxima vez).
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const copia = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copia)); }
    return res;
  }).catch(() => caches.match('./index.html'))));
});
