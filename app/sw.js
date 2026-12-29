/* Guarda la app y las animaciones de la rutina para usarla sin internet. */
const CACHE = 'entreno-v1';
const SHELL = ['./', 'index.html', 'style.css', 'app.js', 'data.json', 'manifest.webmanifest', 'icon.svg'];

self.addEventListener('install', ev => {
  ev.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL);
    try {
      const d = await (await fetch('data.json')).json();
      const ids = new Set();
      for (const b of Object.values(d.split.blocks)) for (const it of b.items) if (it.match.exercise_id) ids.add(it.match.exercise_id);
      for (const id of ['gw-open-book', 'gw-breathing-360', 'gw-rock-back-fists', 'gw-dead-bug-heel-slide']) ids.add(id);
      const urls = [...ids].map(id => d.exercises[id]).filter(x => x && (x.anim || x.still)).map(x => '../' + (x.anim || x.still));
      await Promise.allSettled(urls.map(u => c.add(u)));
    } catch (e) { /* las imágenes se guardan al verlas */ }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', ev => {
  ev.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', ev => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== 'GET' || url.origin !== location.origin) return;
  if (url.pathname.includes('/images/')) {
    // Imágenes: primero la copia guardada.
    ev.respondWith(caches.match(ev.request).then(hit => hit || fetch(ev.request).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(ev.request, copy)); }
      return res;
    })));
    return;
  }
  // App y datos: primero la red, y si no hay, la copia guardada.
  ev.respondWith(fetch(ev.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(ev.request, copy)); }
    return res;
  }).catch(() => caches.match(ev.request).then(hit => hit || caches.match('index.html'))));
});
