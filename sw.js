/* ARCHIVAL data cache.
   Keeps the roster data files (documents/*.txt and documents/*.json) in the browser so repeat visits are instant.
   Stale-while-revalidate: the saved copy is shown immediately and refreshed in the background for next time.
   It never touches pages, styles, scripts, images or any other site (including ARCHID). */
const CACHE = "archival-data-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin || !/\/documents\/(?:files\/)?[^/]+\.(txt|json)$/.test(u.pathname)) return;
  e.respondWith(caches.open(CACHE).then(async cache => {
    const hit = await cache.match(r);
    const net = fetch(r).then(res => { if (res.ok) cache.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
