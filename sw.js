self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.delete('daily-nav-v1').then(() => self.registration.unregister())
  );
});
