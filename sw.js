// Offline support: newest version when the signal is good, saved copy when it is weak or gone.
// Bump CACHE when core files change so phones drop the old copy. Bump CLIPS (here and in app.js) only when demo clips change.
const CACHE = "jeffry-training-v14", CLIPS = "jeffry-clips-v2";
importScripts("./data.js"); // for the exercise list
const THUMBS = Object.values(STRENGTH).flatMap((s) => s.exercises.map((ex) => `./clips/thumbs/${ex.id}.jpg`));
const CORE = ["./", "./index.html", "./styles.css", "./app.js", "./pace.js", "./scene.js", "./data.js", "./manifest.json", "./icon-180.png", "./fonts/national-park.woff2", "./clips/cover-A.jpg", "./clips/cover-B.jpg", ...THUMBS];
const WAIT_MS = 2500; // on a weak signal, use the saved copy after this long

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: "no-cache" })))).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== CLIPS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Safari asks for video in pieces and won't play a saved copy that ignores the request.
async function piece(res, range) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(range || "");
  if (!m) return res;
  const all = await res.blob(), from = +m[1], to = Math.min(m[2] ? +m[2] : Infinity, all.size - 1);
  if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${all.size}` } });
  return new Response(all.slice(from, to + 1), { status: 206, headers: { "Content-Type": "video/mp4", "Accept-Ranges": "bytes", "Content-Range": `bytes ${from}-${to}/${all.size}`, "Content-Length": String(to - from + 1) } });
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== self.location.origin) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const { pathname } = new URL(e.request.url);
  // Demo clips are saved by the page itself (app.js), so here they are only read.
  if (/\/clips\/[^/]+-[ab]\.(mp4|jpg)$/.test(pathname)) return e.respondWith(saved().then((hit) => (hit ? piece(hit, e.request.headers.get("range")) : fetch(e.request))));
  // Pictures and the font never change under the same name: saved copy first.
  const fixed = /\.(jpg|png|woff2)$/.test(pathname);
  // Everything else skips the browser's HTTP cache (GitHub Pages keeps files ~10 min).
  const network = () => fetch(e.request.url, { cache: "no-cache" }).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  });
  e.respondWith((async () => {
    const hit = await saved();
    if (fixed && hit) return hit;
    if (!hit) return network().catch(() => caches.match("./index.html"));
    const fresh = network().catch(() => hit);
    return Promise.race([fresh, new Promise((ok) => setTimeout(() => ok(hit), WAIT_MS))]);
  })());
});
