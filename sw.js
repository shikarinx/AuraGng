/* =================================
   L - AURA GANG | SERVICE WORKER
================================= */

const CACHE_NAME = "aura-gang-v19";

const CORE_FILES = [
  "/",
  "/index.html",
  "/offer",
  "/offer.html",
  "/quiz",
  "/quiz.html",
  "/vi",
  "/vi.html",
  "/winfix",
  "/winfix.html",
  "/lazypay",
  "/lazypay.html",
  "/uonomaster",
  "/uonomaster.html",
  "/paytm",
  "/paytm.html",
  "/bhim",
  "/bhim.html",
  "/terms",
  "/terms.html",
  "/privacy",
  "/privacy.html",
  "/style.css",
  "/main.js",
  "/manifest.json",
  "/logo.png",
  "/favicon.png",
  "/favicon-32.png",
  "/hero.png",
  "/fonts/chopsic.woff",
  "/fonts/bassy.woff",
];

const ALLOWLIST = new Set(CORE_FILES);

// Pre-cache approved static assets during install
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_FILES))
  );
  self.skipWaiting();
});

// Remove outdated caches on activation
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) =>
      Promise.all(
        cacheNames
          .filter((name) => name !== CACHE_NAME)
          .map((name) => caches.delete(name))
      )
    )
  );
  self.clients.claim();
});

function isCacheable(response) {
  if (!response || response.status !== 200 || response.type !== "basic") {
    return false;
  }
  const cacheControl = response.headers.get("Cache-Control") || "";
  return !cacheControl.includes("no-store");
}

function getOfflineFallback(request, pathname) {
  return caches.match(request).then((exact) => {
    if (exact) return exact;
    if (pathname === "/offer" || pathname === "/offer.html") {
      return caches.match("/offer.html");
    }
    if (pathname === "/quiz" || pathname === "/quiz.html") {
      return caches.match("/quiz.html");
    }
    if (pathname === "/vi" || pathname === "/vi.html") {
      return caches.match("/vi.html");
    }
    if (pathname === "/winfix" || pathname === "/winfix.html") {
      return caches.match("/winfix.html");
    }
    if (pathname === "/lazypay" || pathname === "/lazypay.html") {
      return caches.match("/lazypay.html");
    }
    if (pathname === "/uonomaster" || pathname === "/uonomaster.html") {
      return caches.match("/uonomaster.html");
    }
    if (pathname === "/paytm" || pathname === "/paytm.html") {
      return caches.match("/paytm.html");
    }
    if (pathname === "/bhim" || pathname === "/bhim.html") {
      return caches.match("/bhim.html");
    }
    if (pathname === "/terms" || pathname === "/terms.html") {
      return caches.match("/terms.html");
    }
    if (pathname === "/privacy" || pathname === "/privacy.html") {
      return caches.match("/privacy.html");
    }
    if (pathname === "/style.css") {
      return caches.match("/style.css");
    }
    if (pathname === "/main.js") {
      return caches.match("/main.js");
    }
    return caches.match("/index.html");
  });
}

// Network-first for HTML, CSS, JS, and manifest so updates appear right away; cache-first for images
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;

  const requestURL = new URL(event.request.url);
  if (requestURL.origin !== self.location.origin) return;
  if (!ALLOWLIST.has(requestURL.pathname)) return;

  const isCodeOrDoc =
    event.request.mode === "navigate" ||
    (!requestURL.pathname.endsWith(".png") && !requestURL.pathname.endsWith(".woff"));

  if (isCodeOrDoc) {
    event.respondWith(
      fetch(event.request)
        .then((networkResponse) => {
          if (isCacheable(networkResponse)) {
            const copy = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return networkResponse;
        })
        .catch(() => getOfflineFallback(event.request, requestURL.pathname))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) return cachedResponse;

      return fetch(event.request).then((networkResponse) => {
        if (isCacheable(networkResponse)) {
          const copy = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return networkResponse;
      });
    })
  );
});
