// Service worker cache cleaner & safe auto-unregister
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.map((key) => caches.delete(key))))
      .catch(() => {})
      .then(() => self.registration.unregister())
      .catch(() => {})
      .then(() => self.clients.claim())
      .catch(() => {})
  );
});
