const CACHE = 'ascenso-v24';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './train.js', './manifest.webmanifest',
  './fonts/archivo-black.woff2', './fonts/space-mono.woff2', './fonts/space-mono-bold.woff2', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './img/prota.jpg', './img/prota-10.jpg', './img/prota-20.jpg', './img/prota-30.jpg', './img/prota-40.jpg', './img/prota-5.jpg', './img/prota-15.jpg', './img/prota-25.jpg', './img/prota-35.jpg', './img/prota-45.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Red primero (para recibir actualizaciones), caché si no hay conexión.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // no-cache: pregunta siempre al servidor si hay versión nueva (evita la caché de 10 min de GitHub Pages)
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
