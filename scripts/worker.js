self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(VERSION);
      await cache.addAll(
        FILES.map(
          (url) => new Request(url, { credentials: "omit", cache: "reload" }),
        ),
      );
    })(),
  );
});
self.addEventListener("message", (event) => {
  if (event.data === "activate") self.skipWaiting();
});
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith("cost-shell-") && key !== VERSION)
          await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (event) => {
  const r = event.request,
    url = new URL(r.url);
  if (
    r.method !== "GET" ||
    url.origin !== location.origin ||
    url.pathname.startsWith("/api/") ||
    r.headers.has("RSC")
  )
    return;
  if (
    r.mode === "navigate" &&
    ["/", "/workspace", "/guide"].includes(url.pathname)
  ) {
    if (url.searchParams.get("mode") === "connected") return;
    event.respondWith(
      caches
        .open(VERSION)
        .then(async (c) => (await c.match(url.pathname)) || fetch(r)),
    );
    return;
  }
  if (FILES.includes(url.pathname) && !url.search)
    event.respondWith(
      caches
        .open(VERSION)
        .then(async (c) => (await c.match(url.pathname)) || fetch(r)),
    );
});
