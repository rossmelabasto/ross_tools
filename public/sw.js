// Service worker de Ross Tools: hace la app instalable y deja que funcione sin conexión.
//  - Páginas (navegación): primero la red (siempre fresca); si no hay conexión, la última copia guardada.
//  - Archivos estáticos (/_astro/*, íconos, fuentes de marca): primero la copia guardada y se actualiza en segundo plano.
//  - NO toca /api/, las páginas de Word a PDF (necesitan sus cabeceras de aislamiento) ni el motor de la CDN de ZetaOffice.
const VERSION = 'v2';
const PAGES = `pages-${VERSION}`, STATIC = `static-${VERSION}`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(PAGES).then((c) => c.addAll(['/', '/en/'])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => ![PAGES, STATIC].includes(k)).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const isWordPage = (p) => p.startsWith('/word-a-pdf') || p.startsWith('/en/word-to-pdf');
self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  const sameOrigin = url.origin === location.origin;
  if (sameOrigin && (url.pathname.startsWith('/api/') || isWordPage(url.pathname) || url.pathname.startsWith('/zeta/'))) return;

  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(PAGES).then((c) => c.put(req, copy)); } return res; })
      .catch(() => caches.match(req).then((hit) => hit || caches.match(url.pathname.startsWith('/en/') ? '/en/' : '/'))));
    return;
  }
  // Motores y modelos pesados (OCR, IA de fondo, ONNX, lector de códigos): una vez guardados se sirven de la caché sin volver a bajarlos
  const heavy = sameOrigin && /^\/(ocr|ort|models)\//.test(url.pathname);
  if (heavy) {
    e.respondWith(caches.open(STATIC).then(async (c) => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok && res.status === 200) c.put(req, res.clone());
      return res;
    }));
    return;
  }
  const brand = url.hostname === 'brand.rossmel.com';
  if (sameOrigin || brand) {
    e.respondWith(caches.open(STATIC).then(async (c) => {
      const hit = await c.match(req);
      const net = fetch(req).then((res) => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
  }
});
