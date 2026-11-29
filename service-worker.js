/* Cache Cloud Cream Island modules and hero assets for fast repeat loads / refreshes. */

const CACHE_ID = "cloud-cream-island-v1";

const PRECACHE = [
  "macaron-town/island.js",
  "macaron-town/island.css",
  "macaron-town/vendor/three/build/three.module.js",
  "macaron-town/vendor/three/build/three.core.js",
  "macaron-town/src/app/World.js",
  "macaron-town/src/render/shared.js",
  "macaron-town/src/assets/registry.js",
  "assets/hero/cloud-cream-island.jpg",
  "assets/hero/loader-macaron.png",
];

function assetUrl(path) {
  return new URL(path, self.location.href).href;
}

function isIslandAsset(url) {
  const { pathname } = new URL(url);
  return (
    pathname.includes("/macaron-town/") ||
    pathname.includes("/assets/hero/cloud-cream-island") ||
    pathname.includes("/assets/hero/loader-macaron")
  );
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_ID)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE.map((path) => cache.add(assetUrl(path)).catch(() => undefined)),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_ID).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const url = event.request.url;
  if (!url.startsWith(self.location.origin)) return;
  if (event.request.mode === "navigate") return;

  if (!isIslandAsset(url)) return;

  event.respondWith(
    caches.open(CACHE_ID).then(async (cache) => {
      const cached = await cache.match(event.request, { ignoreSearch: true });
      if (cached) return cached;

      const response = await fetch(event.request);
      if (response.ok) {
        cache.put(event.request, response.clone());
      }
      return response;
    }),
  );
});