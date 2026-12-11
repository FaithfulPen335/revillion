// Revillion offline copy: network first, so you always get the newest game online, and the saved copy when you have no signal.
const C = "revillion-offline-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("message", (e) => {
  if (e.data !== "cache") return;
  e.waitUntil((async () => {
    const c = await caches.open(C);
    let ok = 0;
    for (const u of ["./", "index.html", "daily.json", "accepted.json", "rarity.json"]) {
      try { const r = await fetch(u, { cache: "no-store" }); if (r.ok) { await c.put(u, r); ok++; } } catch {}
    }
    (await self.clients.matchAll()).forEach((cl) => cl.postMessage({ cached: ok }));
  })());
});
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then((res) => { if (res.ok) { const cp = res.clone(); caches.open(C).then((c) => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match("index.html")))
  );
});
