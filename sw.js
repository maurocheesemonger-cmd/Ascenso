const CACHE = 'ascenso-v44';
const ASSETS = ['./', './index.html', './styles.css', './app.js', './train.js', './libre.js', './ritual.js', './senderos.js', './pica.js', './jefes.js', './fx.js', './paisajes.js', './arcos.js', './arranque.js', './dias.js', './rutinas.js', './impulso.js', './infernal.js', './manifest.webmanifest',
  './fonts/archivo-black.woff2', './fonts/space-mono.woff2', './fonts/space-mono-bold.woff2', './icons/icon-192.png', './icons/icon-512.png', './icons/apple-touch-icon.png', './img/prota.jpg', './img/prota-10.jpg', './img/prota-20.jpg', './img/prota-30.jpg', './img/prota-40.jpg', './img/prota-5.jpg', './img/prota-15.jpg', './img/prota-25.jpg', './img/prota-35.jpg', './img/prota-45.jpg'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Red primero (para recibir actualizaciones). Si tarda más de 3 s o no hay conexión, se abre lo guardado.
const SLOW_MS = 3000;
let slowUntil = 0;
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const cached = () => caches.match(e.request).then(r => r || (e.request.mode === 'navigate' ? caches.match('./index.html') : undefined));
  // no-cache: pregunta siempre al servidor si hay versión nueva (evita la caché de 10 min de GitHub Pages)
  let settled = false;
  const net = fetch(e.request, { cache: 'no-cache' }).then(res => {
    settled = true;
    if (res.ok) { const copy = res.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return res;
  });
  // Si una petición ya ha ido lenta, las siguientes salen directas de lo guardado durante unos segundos.
  const wait = Date.now() < slowUntil ? 0 : SLOW_MS;
  const slow = new Promise(ok => setTimeout(ok, wait)).then(cached).then(r => { if (r && !settled) slowUntil = Date.now() + 15000; return r || net; });
  e.respondWith(Promise.race([net, slow]).catch(() => cached().then(r => r || Response.error())));
});
