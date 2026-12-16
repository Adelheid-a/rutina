// Guarda todos los archivos la primera vez para que la app abra sin internet.
const CACHE = 'rutina-v22';
const FILES = [
  './', 'index.html', 'styles.css', 'app.js', 'data.js', 'illus.js', 'sync.js', 'comida.js', 'manifest.webmanifest',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'assets/fonts/big-shoulders-display-latin.woff2', 'assets/fonts/big-shoulders-display-latin-ext.woff2',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// primero la copia guardada; si hay red, se actualiza en segundo plano
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // la nube (Supabase) va directo a la red, nunca desde el caché
  if (new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => {
      const net = fetch(e.request)
        .then((res) => {
          if (res && res.ok && new URL(e.request.url).origin === location.origin) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(e.request, copy));
          }
          return res;
        })
        .catch(() => hit);
      return hit || net;
    })
  );
});
