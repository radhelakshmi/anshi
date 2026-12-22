const CACHE_NAME = "rl33-shell-v1";
const APP_ROOT = "/anshi/";
const CORE_ASSETS = [
  APP_ROOT,
  APP_ROOT + "index.html",
  APP_ROOT + "manifest.webmanifest",
  APP_ROOT + "assets/rl33-logo.webp",
  APP_ROOT + "assets/rl33-app-192.png",
  APP_ROOT + "assets/rl33-app-512.png",
  APP_ROOT + "assets/rl33-app-maskable-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(CORE_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);

  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // Network-first keeps published GitHub Pages content fresh; cache is the offline fallback.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.ok) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === "navigate") {
          return (await caches.match(APP_ROOT + "index.html")) || Response.error();
        }
        return Response.error();
      })
  );
});
