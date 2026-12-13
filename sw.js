// Service worker de ZENCO: la app abre rápido y también sin conexión.
// Cada vez que cambies archivos del sitio, sube el número de VERSION.
const VERSION = "zenco-v14";
const SHELL = [
  "./", "index.html", "casas.html", "remodelaciones.html", "habilitacion-comercial.html",
  "terrazas-quinchos.html", "gestion-de-obra.html", "privacidad.html", "404.html",
  "estilos.css", "script.js", "principal.js", "inicio.js", "efectos.js", "analitica.js", "calculadora.js", "panel.html", "panel.css", "panel.js",
  "manifest.json", "logo.png", "logo-480.png", "icon-192.png", "favicon-128.png", "fondo-m.webp"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION).then((c) => Promise.all(SHELL.map((u) => c.add(u).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Páginas: primero la red (siempre lo más nuevo); sin conexión, la copia guardada
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return r;
      }).catch(() =>
        caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match("index.html"))
      )
    );
    return;
  }

  // CSS y JS: primero la red (así un cambio publicado se ve al tiro); sin conexión, la copia guardada
  if (/\.(js|css)$/.test(url.pathname)) {
    e.respondWith(
      fetch(req).then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return r;
      }).catch(() => caches.match(req))
    );
    return;
  }

  // Imágenes: se muestran al instante desde la copia y se actualizan por detrás
  e.respondWith(
    caches.match(req).then((cached) => {
      const red = fetch(req).then((r) => {
        if (r.ok) { const copy = r.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
        return r;
      }).catch(() => cached);
      return cached || red;
    })
  );
});
