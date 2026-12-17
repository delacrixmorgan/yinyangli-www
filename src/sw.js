// Service worker: makes the app installable and lets it run offline.
// The build (vite.config.ts) prepends VERSION and PRECACHE, the list of files
// in dist/, and writes the result to dist/sw.js. It is not used in dev.
/* global VERSION, PRECACHE */

const SHELL = `yinyangli-${VERSION}`;
const FONTS = 'yinyangli-fonts';
const scope = new URL(self.registration.scope);
const indexUrl = new URL('index.html', scope).href;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((cache) => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

// Drop the previous version's files once this one is in charge. The fonts
// cache is kept: Google Fonts files never change at the same URL.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((k) => k !== SHELL && k !== FONTS).map((k) => caches.delete(k))),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === scope.origin) {
    // The page itself, at the scope root with any query (the date is in the
    // hash, which never reaches the server). Other paths, like robots.txt,
    // go to the network.
    const isShell =
      req.mode === 'navigate' &&
      (url.pathname === scope.pathname || url.href.split('?')[0] === indexUrl);
    event.respondWith(
      caches
        .match(isShell ? indexUrl : req, { ignoreSearch: isShell })
        .then((hit) => hit || fetch(req)),
    );
    return;
  }

  // Google Fonts: font files are immutable, so serve them from the cache.
  // The stylesheet can change, so serve the cached copy and refresh it.
  if (url.hostname === 'fonts.gstatic.com') {
    event.respondWith(
      caches.open(FONTS).then((cache) =>
        cache.match(req).then(
          (hit) =>
            hit ||
            fetch(req).then((res) => {
              if (res.ok) cache.put(req, res.clone());
              return res;
            }),
        ),
      ),
    );
  } else if (url.hostname === 'fonts.googleapis.com') {
    event.respondWith(
      caches.open(FONTS).then((cache) =>
        cache.match(req).then((hit) => {
          const fresh = fetch(req)
            .then((res) => {
              if (res.ok) cache.put(req, res.clone());
              return res;
            })
            .catch(() => hit || Response.error());
          if (hit) {
            event.waitUntil(fresh);
            return hit;
          }
          return fresh;
        }),
      ),
    );
  }
  // Anything else (GoatCounter) goes straight to the network.
});
