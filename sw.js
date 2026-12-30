// Una cosa buena: la app se guarda entera en el dispositivo y se abre sin conexión.
// Solo guarda los archivos de la app; las frases están en la base de datos del dispositivo y no pasan por aquí.
const CACHE = "una-cosa-buena-b0e13523f2";
const ARCHIVOS = ["./", "manifest.webmanifest", "icono-180.png", "icono-192.png", "icono-512.png", "icono-mascara-512.png", "fuente/space-grotesk-latin.woff2", "fuente/space-grotesk-latin-ext.woff2"];

async function completa() {
  const c = await caches.open(CACHE);
  await Promise.all(ARCHIVOS.map(async (a) => {
    if (await c.match(a)) return;
    // (con la versión en la dirección, el servidor no puede dar una copia vieja)
    const r = await fetch(a + "?" + CACHE, { cache: "no-cache" });
    if (!r.ok) throw new Error(a + " " + r.status);
    await c.put(a, r);
  }));
}
self.addEventListener("install", (e) => { e.waitUntil(completa().then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => {
  // (solo se borran las versiones viejas de esta app: otras apps de la misma dirección tienen las suyas)
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("una-cosa-buena-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("message", (e) => { if (e.data === "completa") e.waitUntil(completa().catch(() => {})); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), base = new URL("./", self.location);
  if (e.request.method !== "GET" || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return;
  const pagina = e.request.mode === "navigate";
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hay = await c.match(pagina ? "./" : e.request, { ignoreSearch: true });
    return hay || fetch(e.request);
  })());
});
