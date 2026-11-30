/* Offline-Cache: App-Hülle sofort aus dem Cache, Aktualisierung im Hintergrund. */
const CACHE = "feldapp-v8";
const SHELL = ["./", "index.html", "styles.css", "i18n.js", "pack-shk.js", "pack-shk.en.js", "demo.js", "demo.en.js", "core.js", "app.js", "manifest.webmanifest", "manifest.en.webmanifest", "icon.svg",
  "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "vendor/jspdf.umd.min.js", "rechtliches/seite.css", "rechtliches/datenschutz.html", "rechtliches/privacy.html", "rechtliches/support.html", "rechtliches/help.html", "rechtliches/nutzungsbedingungen.html", "rechtliches/terms.html", "fonts/fonts.css", "fonts/InstrumentSans-latin-ext.woff2", "fonts/InstrumentSans-latin.woff2", "fonts/PublicSans-latin-ext.woff2", "fonts/PublicSans-latin.woff2"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then((hit) => {
    const net = fetch(e.request).then((res) => { if (res && (res.ok || res.type === "opaque")) caches.open(CACHE).then((c) => c.put(e.request, res.clone())); return res; }).catch(() => hit);
    return hit || net;
  }));
});
