// Keeps Gardenly working offline. The first visit (online) saves the whole
// app in the browser; after that it opens from there, with or without a
// connection. People's data is never here: the app keeps it in IndexedDB.
//
// tool/build_web.ps1 writes offline_manifest.json (every file of the build)
// and stamps this file with the build's version below. A new build gives a
// new version, so browsers fetch it in the background next time they're
// online, and the app updates on the following launch.

const VERSION = '941b7cd9dcfb6f5c';
const CACHE = `gardenly-${VERSION}`;

// Built with `flutter run` (or without the build script) the stamp is still
// a placeholder: files change on every restart there, so keep nothing.
const STAMPED = !VERSION.startsWith('__');

// Where Flutter fetches Roboto, and fonts for characters the app's own
// fonts lack (emoji, other scripts).
const FONT_HOST = 'https://fonts.gstatic.com/';

const scoped = (path) => new URL(path, self.registration.scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      if (STAMPED) {
        const response = await fetch(scoped('offline_manifest.json'), {
          cache: 'no-store',
        });
        const files = await response.json();
        const cache = await caches.open(CACHE);
        await cache.addAll(
          files.map((file) => new Request(scoped(file), { cache: 'reload' })),
        );
      }
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('gardenly-') && name !== CACHE) {
          await caches.delete(name);
        }
      }
      if (!STAMPED) {
        await self.registration.unregister();
        return;
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener('fetch', (event) => {
  if (!STAMPED) return;
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const ours = url.origin === self.location.origin;
  if (!ours && !request.url.startsWith(FONT_HOST)) return;
  if (ours && url.pathname.endsWith('/offline_manifest.json')) return;

  if (request.mode === 'navigate') {
    event.respondWith(openPage(request));
  } else {
    event.respondWith(savedFirst(request));
  }
});

// The page itself: whichever address it was opened at, it's index.html.
async function openPage(request) {
  const saved =
    (await caches.match(request, { ignoreSearch: true })) ||
    (await caches.match(scoped('index.html')));
  return saved || fetch(request);
}

// Everything else comes from the saved copy, or is fetched and saved.
async function savedFirst(request) {
  const saved = await caches.match(request);
  if (saved) return saved;
  const response = await fetch(request);
  // Only whole files: sounds can arrive in parts (206), which can't be saved.
  if (response.status === 200) {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

// The page lists what it loaded before this worker was running (the first
// visit): the engine build this browser uses, Roboto, and so on.
self.addEventListener('message', (event) => {
  if (!STAMPED || event.data?.type !== 'keep') return;
  event.waitUntil(keep(event.data.urls || []));
});

async function keep(urls) {
  const cache = await caches.open(CACHE);
  for (const href of urls) {
    let url;
    try {
      url = new URL(href);
    } catch {
      continue;
    }
    const ours = url.origin === self.location.origin;
    if (!ours && !href.startsWith(FONT_HOST)) continue;
    if (url.pathname.endsWith('/offline_manifest.json')) continue;
    if (await cache.match(href)) continue;
    try {
      const response = await fetch(href, { mode: ours ? 'same-origin' : 'cors' });
      if (response.status === 200) await cache.put(href, response);
    } catch {
      // Offline already, or gone: it'll be fetched again when it's needed.
    }
  }
}
