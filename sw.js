const CACHE_NAME = "kleannara-union-v10-20261229";
const PRECACHE = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./flag-hd.png",
  "./company-logo.png"
];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE).catch(() => {}))
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const reqUrl = event.request.url;
  const isSameOrigin = reqUrl.startsWith(self.location.origin);
  if (!isSameOrigin) return;
  const isAppShell =
    event.request.mode === "navigate" ||
    /\.(html|js|css|json)(\?|$)/i.test(reqUrl);
  const netReq = isAppShell
    ? fetch(event.request, { cache: "no-store" })
    : fetch(event.request);
  event.respondWith(
    netReq
      .then((res) => {
        if (res && res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});
