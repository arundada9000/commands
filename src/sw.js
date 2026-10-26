/* Offline support. Assets carry a version in their address, so a saved copy is always the right one.
   Pages come from the network first, with the saved copy after three seconds or when there is no signal. */
const BUILD = "__BUILD__";
const CORE = __CORE__;
const NAME = "deck-" + BUILD, VISITED = "deck-visited";

self.addEventListener("install", (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "reload" }))))));
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== NAME && k !== VISITED) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener("message", (e) => { if (e.data === "skip") self.skipWaiting(); });

const saved = async (req) => (await (await caches.open(NAME)).match(req)) || (await (await caches.open(VISITED)).match(req));

async function visit(req) {
  const u = new URL(req.url), key = u.origin + u.pathname;
  const net = fetch(req).then(async (r) => {
    if (r.ok && !r.redirected && r.type === "basic") { const c = await caches.open(CORE.includes(u.pathname) ? NAME : VISITED); await c.put(key, r.clone()); }
    return r;
  });
  const old = await saved(key);
  if (!old) return net.catch(() => saved("/offline").then((r) => r || Response.error()));
  net.catch(() => {});
  return Promise.race([net, new Promise((ok) => setTimeout(ok, 3000, old))]).catch(() => old);
}

self.addEventListener("fetch", (e) => {
  const req = e.request, u = new URL(req.url);
  if (req.method !== "GET" || u.origin !== location.origin) return;
  if (req.mode === "navigate") return e.respondWith(visit(req));
  if (/^\/(fonts|icons)\//.test(u.pathname) || u.search.startsWith("?v=")) e.respondWith(saved(req).then((r) => r || fetch(req).then(async (n) => { if (n.ok) (await caches.open(VISITED)).put(req, n.clone()); return n; })));
  else if (u.pathname.startsWith("/api/")) e.respondWith(fetch(req).then(async (n) => { if (n.ok) (await caches.open(VISITED)).put(req, n.clone()); return n; }).catch(async () => (await saved(req)) || Response.error()));
});
