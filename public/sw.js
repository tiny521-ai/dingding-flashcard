importScripts("https://storage.googleapis.com/workbox-cdn/releases/7.3.0/workbox-sw.js");

workbox.setConfig({ debug: false });

// Precache offline fallback on install
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open("offline-cache").then((cache) => cache.add("/offline.html"))
  );
});

// JS/CSS — CacheFirst (hashed filenames in Next.js)
workbox.routing.registerRoute(
  ({ request }) => request.destination === "script" || request.destination === "style",
  new workbox.strategies.CacheFirst({ cacheName: "static-resources" })
);

// Audio — CacheFirst
workbox.routing.registerRoute(
  ({ request }) => request.destination === "audio",
  new workbox.strategies.CacheFirst({
    cacheName: "audio-cache",
    plugins: [
      new workbox.expiration.ExpirationPlugin({ maxEntries: 200, maxAgeSeconds: 30 * 24 * 60 * 60 }),
    ],
  })
);

// API — NetworkFirst, fallback to cache
workbox.routing.registerRoute(
  ({ url }) => url.pathname.startsWith("/api/"),
  new workbox.strategies.NetworkFirst({
    cacheName: "api-cache",
    networkTimeoutSeconds: 3,
    plugins: [
      new workbox.expiration.ExpirationPlugin({ maxEntries: 50, maxAgeSeconds: 60 * 60 }),
    ],
  })
);

// Images — StaleWhileRevalidate
workbox.routing.registerRoute(
  ({ request }) => request.destination === "image",
  new workbox.strategies.StaleWhileRevalidate({
    cacheName: "image-cache",
    plugins: [
      new workbox.expiration.ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 7 * 24 * 60 * 60 }),
    ],
  })
);

// Offline fallback for navigation
workbox.routing.registerRoute(
  new workbox.routing.NavigationRoute(
    async () => {
      const cache = await caches.open("offline-cache");
      const cached = await cache.match("/offline.html");
      return cached || new Response("You are offline", {
        status: 200,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      });
    },
    { allowlist: [/^\/(?!api\/).*/] }
  )
);

// Activate new SW immediately
workbox.core.skipWaiting();
workbox.core.clientsClaim();
