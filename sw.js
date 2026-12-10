/* AlphaLifaLouge service worker v5
   Refresh app shell from network when available, use a safe cached fallback offline.
   Cache media and local assets for repeat/offline use.
*/
const CACHE_NAME = 'alphalifa-v23';
const APP_SHELL = [
  './', './index.html', './styles.css', './app.js',
  './manifest.webmanifest',
  './assets/icon-192.png', './assets/icon-512.png', './assets/apple-touch-icon.png',
  './assets/bubu-dudu-walk-hi-transparent.gif',
  './assets/garden-morning.webp', './assets/garden-afternoon.webp', './assets/garden-night.webp',
  './assets/garden-morning-mobile.gif', './assets/garden-afternoon-mobile.gif', './assets/garden-evening-mobile.gif',
  './assets/garden-foreground.webp'
];
const BASE_URL = new URL('./', self.registration.scope);
const INDEX_URL = new URL('./index.html', BASE_URL).href;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL.map((path) => new URL(path, BASE_URL).href));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith('alphalifa-') && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

async function findCachedFallback(request) {
  const exact = await caches.match(request);
  if (exact) return exact;
  const url = new URL(request.url);
  // CSS/JS are versioned with query strings in the HTML. Match their
  // canonical same-origin path when offline rather than returning HTML as CSS.
  const canonical = new URL(url.pathname, self.location.origin).href;
  const canonicalHit = await caches.match(canonical);
  if (canonicalHit) return canonicalHit;
  return caches.match(INDEX_URL);
}

async function networkFirst(request) {
  try {
    const response = await fetch(request, { cache: 'no-store' });
    if (response && response.ok) {
      const cache = await caches.open(CACHE_NAME);
      const url = new URL(request.url);
      const key = new URL(url.pathname, self.location.origin).href;
      await cache.put(key, response.clone());
    }
    return response;
  } catch (error) {
    const cached = await findCachedFallback(request);
    if (cached) return cached;
    throw error;
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok && response.type !== 'opaque') {
    const cache = await caches.open(CACHE_NAME);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const appShellRequest = request.mode === 'navigate' || /\.(?:html|css|js|webmanifest)$/i.test(url.pathname);
  event.respondWith(appShellRequest ? networkFirst(request) : cacheFirst(request));
});
