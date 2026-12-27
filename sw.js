/* Chinese 80/20 service worker: makes the app open offline.
   App files: change APP_V after every update so phones get the new version.
   Voice files (audio/*.json): saved the first time they load. If you replace a
   voice file that already exists, change AUDIO_V too. New voice files need no change. */
const APP_V = "app-2026-12-28a";
const AUDIO_V = "audio-1";
const FONT_C = "fonts-1";
const CORE = ["./", "index.html", "manifest.webmanifest",
  "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-192.png",
  "icons/maskable-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(APP_V).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  const keep = [APP_V, AUDIO_V, FONT_C];
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => !keep.includes(k)).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

function timeout(ms) { return new Promise((_, rej) => setTimeout(() => rej(new Error("slow")), ms)); }

self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // Google Fonts: use the saved copy, refresh it in the background
  if (url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com") {
    e.respondWith(caches.open(FONT_C).then(async c => {
      const hit = await c.match(req);
      const net = fetch(req).then(r => { if (r.ok || r.type === "opaque") c.put(req, r.clone()); return r; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (url.origin !== self.location.origin) return;

  // Voice packs: saved copy first (they are big and rarely change)
  if (url.pathname.includes("/audio/")) {
    e.respondWith(caches.open(AUDIO_V).then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    }));
    return;
  }

  // The page itself: try the internet first (to get updates), fall back to the saved copy
  if (req.mode === "navigate") {
    e.respondWith((async () => {
      const c = await caches.open(APP_V);
      try {
        const r = await Promise.race([fetch(req), timeout(4000)]);
        if (r && r.ok) c.put("index.html", r.clone());
        return r;
      } catch (err) {
        return (await c.match("index.html")) || (await c.match("./")) || Response.error();
      }
    })());
    return;
  }

  // Other app files: saved copy first, then the internet
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(APP_V).then(c => c.put(req, copy)); }
    return r;
  })));
});
