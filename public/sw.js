// Service worker do protótipo: tenta a rede primeiro e, sem internet, usa a última cópia guardada.
const CACHE = 'vetbook-v1';

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.add('./')).then(() => self.skipWaiting()));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key !== CACHE).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(
    fetch(request)
      .then(response => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then(cache => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        // ignoreVary: o mesmo arquivo pode ter sido guardado por um pedido com cabeçalhos diferentes
        const hit = await caches.match(request, {ignoreVary: true});
        if (hit) return hit;
        if (request.mode === 'navigate') {
          const page = await caches.match('./', {ignoreVary: true});
          if (page) return page;
        }
        return Response.error();
      })
  );
});
