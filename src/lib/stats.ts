// Estadísticas anónimas de uso de Ross Tools (web, PWA y app Android) con Umami autoalojado en stats.rossmel.com.
// Una sola implementación para los tres: cada evento lleva `source` (web | pwa | apk) para poder separarlos.
//
// Qué se manda (y qué NO): ver /privacidad. En corto:
//  - SÍ: página, herramienta, acciones (toques en botones), opciones elegidas en listas/casillas/deslizadores,
//    extensión y tamaño aproximado de los archivos, errores (con el texto depurado), versión, idioma y datos de
//    pantalla/dispositivo. El servidor añade país, navegador y sistema por el agente de usuario y la IP (sin guardarla).
//  - NO: el contenido ni el nombre de ningún archivo, nada de lo que se escribe en campos de texto, cookies ni
//    identificadores persistentes. Se respeta «No rastrear» (DNT) y el control global de privacidad (GPC), y hay un
//    interruptor en /privacidad.
import { isNative } from './native';

const ENDPOINT = 'https://stats.rossmel.com/api/send';
const SITE_PROD = '6d3816c1-9140-4270-9012-1a5d0d0d4bc3'; // Ross Tools
const SITE_TEST = 'b09fba95-db28-4a49-ae2e-3397013b13d7'; // Ross Tools (pruebas): para desarrollo y tests
const K_OFF = 'rt-stats'; // 'off' = el usuario las desactivó en este dispositivo
const K_DEBUG = 'rt-stats-debug'; // '1' = manda al sitio de pruebas aunque no sea producción
const K_QUEUE = 'rt-stats-q'; // cola de eventos sin conexión (solo app)
const MAX_QUEUE = 150;
const MAX_PER_PAGE = 400; // tope de eventos por carga de página: un bucle no debe inundar el servidor

type Val = string | number | boolean;
type Data = Record<string, Val>;
interface Payload { website: string; hostname: string; url: string; language: string; screen: string; referrer?: string; name?: string; data?: Data; timestamp: number }

const ls = {
  get: (k: string) => { try { return localStorage.getItem(k); } catch { return null; } },
  set: (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* modo privado */ } },
  del: (k: string) => { try { localStorage.removeItem(k); } catch { /* idem */ } },
};

/** Desactivadas por el usuario, por «No rastrear» o por el control global de privacidad */
export function statsEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  if (ls.get(K_OFF) === 'off') return false;
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return !(n.doNotTrack === '1' || (n.doNotTrack as string) === 'yes' || n.globalPrivacyControl);
}
export const setStatsEnabled = (on: boolean) => (on ? ls.del(K_OFF) : ls.set(K_OFF, 'off'));
/** ¿Lo apagó el navegador (DNT/GPC) y no el usuario? Para decirlo en /privacidad */
export function blockedByBrowser(): boolean {
  const n = navigator as Navigator & { globalPrivacyControl?: boolean };
  return n.doNotTrack === '1' || (n.doNotTrack as string) === 'yes' || Boolean(n.globalPrivacyControl);
}

function site(): string | null {
  if (ls.get(K_DEBUG) === '1') return SITE_TEST;
  if (isNative() || location.hostname === 'tools.rossmel.com') return SITE_PROD;
  return null; // localhost, previews de Cloudflare, etc.: no se mide
}
const source = (): 'apk' | 'pwa' | 'web' => (isNative() ? 'apk' : matchMedia('(display-mode: standalone)').matches ? 'pwa' : 'web');
const toolId = () => document.body?.dataset.tool || '';
/** Ruta sin `index.html`, sin barra final, sin parámetros ni ancla (pueden llevar datos) */
const pagePath = () => location.pathname.replace(/index\.html$/, '').replace(/(.)\/+$/, '$1') || '/';

export const sizeBucket = (bytes: number): string =>
  bytes < 100e3 ? '<100KB' : bytes < 1e6 ? '100KB-1MB' : bytes < 10e6 ? '1-10MB' : bytes < 50e6 ? '10-50MB' : '>50MB';
/** Solo la extensión (nunca el nombre): «Factura.PDF» → «pdf» */
export const extOf = (name: string): string => { const m = /\.([a-z0-9]{1,5})$/i.exec(name); return m ? m[1].toLowerCase() : 'other'; };

/** Quita de un texto de error lo que pudiera ser personal: nombres de archivo, correos, números largos, parámetros de URL */
export function scrub(s: string, max = 160): string {
  return String(s)
    .replace(/https?:\/\/[^\s)'"]+/g, (u) => u.split(/[?#]/)[0])
    // Rutas del equipo (pueden llevar el nombre de usuario): C:\Users\Ana\…, /home/ana/…, /storage/emulated/0/…
    .replace(/(?:[A-Za-z]:\\|\\\\|\/(?:home|Users|storage|sdcard|data|tmp|var)\/)[^'"<>\n]*/g, '<path>')
    // Nombres de archivo, también con espacios o paréntesis: «Contrato final (2).docx»
    .replace(/[^'"<>:|?*\\/\n]{1,60}\.(pdf|docx?|xlsx?|pptx?|odt|ods|odp|png|jpe?g|webp|gif|svg|avif|heic|zip|txt|csv|json|md|mp[34]|wav)\b/gi, '<file>')
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, '<email>')
    .replace(/\d{6,}/g, '#')
    .replace(/\s+/g, ' ').trim().slice(0, max);
}

// ── Envío y cola ──────────────────────────────────────────────────────────────────────────────────────────────────
let sent = 0;
let referrerSent = false;
const readQueue = (): Payload[] => { try { return JSON.parse(ls.get(K_QUEUE) || '[]'); } catch { return []; } };
const writeQueue = (q: Payload[]) => ls.set(K_QUEUE, JSON.stringify(q.slice(-MAX_QUEUE)));

async function post(p: Payload): Promise<boolean> {
  try {
    const r = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type: 'event', payload: p }), keepalive: true, credentials: 'omit' });
    return r.ok;
  } catch { return false; }
}
function dispatch(p: Payload) {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return void writeQueue([...readQueue(), p]);
  // Si falla con conexión, esperamos un poco antes de encolar: cuando el fallo viene de que la página navegó (el WebView cancela
  // el envío aunque ya llegó), ese temporizador muere con la página y no se duplica el evento; si fue la red, la página sigue viva.
  post(p).then((ok) => { if (!ok) setTimeout(() => writeQueue([...readQueue(), p]), 1500); });
}
export async function flushQueue(): Promise<void> {
  const q = readQueue();
  if (!q.length || navigator.onLine === false) return;
  ls.del(K_QUEUE);
  const failed: Payload[] = [];
  for (const p of q) if (!(await post(p))) failed.push(p);
  if (failed.length) writeQueue([...failed, ...readQueue()]);
}

function build(name: string | undefined, data: Data): Payload | null {
  const website = site();
  if (!website || !statsEnabled() || sent >= MAX_PER_PAGE) return null;
  sent++;
  const src = source();
  const p: Payload = {
    website,
    hostname: src === 'apk' ? 'apk.tools.rossmel.com' : 'tools.rossmel.com',
    url: pagePath(),
    language: navigator.language || '',
    screen: `${screen.width}x${screen.height}`,
    timestamp: Math.floor(Date.now() / 1000),
  };
  if (name) p.name = name;
  else if (!referrerSent && document.referrer) { // solo en la primera visita de la carga: origen y ruta, sin parámetros
    referrerSent = true;
    try { const r = new URL(document.referrer); if (r.origin !== location.origin) p.referrer = r.origin + r.pathname; } catch { /* sin referrer */ }
  }
  if (name) p.data = { source: src, version: document.body?.dataset.appVersion || '', lang: document.documentElement.lang || '', tool: toolId(), ...data };
  return p;
}

/** Registra un evento con nombre y datos planos (texto, número o booleano) */
export function track(name: string, data: Data = {}): void {
  const p = build(name, data);
  if (p) dispatch(p);
}
const pageview = () => { const p = build(undefined, {}); if (p) dispatch(p); };

// ── Captura automática ───────────────────────────────────────────────────────────────────────────────────────────
let lastRun = 0; // cuándo se pulsó por última vez un botón principal (para medir cuánto tardó un resultado)
let errors = 0;
const seenErr = new Set<string>();

function env(): Data {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string; saveData?: boolean }; userAgentData?: { platform?: string; mobile?: boolean; brands?: { brand: string; version: string }[] } };
  const brands = (n.userAgentData?.brands ?? []).filter((b) => !/not.?a.?brand/i.test(b.brand)).map((b) => `${b.brand} ${b.version}`).join(', ');
  return {
    vw: innerWidth, vh: innerHeight, dpr: Math.round(devicePixelRatio * 100) / 100,
    cores: n.hardwareConcurrency || 0, mem: n.deviceMemory || 0, touch: n.maxTouchPoints > 0,
    dark: matchMedia('(prefers-color-scheme: dark)').matches, net: n.connection?.effectiveType || '', saver: Boolean(n.connection?.saveData),
    ua_platform: n.userAgentData?.platform || '', ua_mobile: Boolean(n.userAgentData?.mobile), ua_brands: brands,
    langs: (n.languages || []).slice(0, 3).join(','),
  };
}

function reportError(kind: string, message: string, where = '', line = 0) {
  if (errors >= 8) return; // un fallo repetido no debe inundar
  const msg = scrub(message);
  if (!msg || seenErr.has(msg)) return;
  seenErr.add(msg); errors++;
  track('error', { kind, msg, where: scrub(where.split(/[?#]/)[0].split('/').pop() || '', 60), line, online: navigator.onLine, ...env() });
}

function labelOf(t: Element): string {
  const el = t as HTMLElement;
  if (el.dataset.track) return el.dataset.track;
  if (el.id) return el.id;
  const cls = [...el.classList].find((c) => /^btn/.test(c));
  return cls ? `${el.tagName.toLowerCase()}.${cls}` : el.tagName.toLowerCase(); // jamás el texto: puede incluir nombres de archivo
}

function onClick(e: Event) {
  const target = (e.target as Element | null)?.closest?.('a,button,[role=button],summary,[data-track],label,select') as HTMLElement | null;
  if (!target) return;
  if (target instanceof HTMLAnchorElement && target.hasAttribute('download')) {
    if ((target as unknown as { __tracked?: boolean }).__tracked) return; // ya contado por HTMLAnchorElement.click()
    return track('download', { ext: extOf(target.getAttribute('download') || ''), via: 'link' });
  }
  if (target.hasAttribute('data-copy')) return track('copy', { what: target.dataset.copy || '' });
  if (target.matches('.btn-primary,#run,[data-track=run]')) lastRun = Date.now();
  const d: Data = { el: labelOf(target) };
  if (target instanceof HTMLAnchorElement && target.href) {
    try {
      const u = new URL(target.href, location.href);
      if (u.origin === location.origin || u.hostname === 'localhost') d.to = u.pathname.replace(/index\.html$/, '').replace(/(.)\/+$/, '$1') || '/';
      else { d.outbound = u.hostname; track('outbound', { host: u.hostname }); return; }
    } catch { /* href raro */ }
  }
  track('tap', d);
}

function onChange(e: Event) {
  const t = e.target;
  if (t instanceof HTMLInputElement && t.type === 'file') {
    const files = [...(t.files ?? [])];
    if (!files.length) return;
    return track('file_add', { count: files.length, exts: [...new Set(files.map((f) => extOf(f.name)))].join(','), size: sizeBucket(files.reduce((s, f) => s + f.size, 0)), via: 'picker' });
  }
  // Opciones: solo controles con valores cerrados (listas, casillas, selectores, deslizadores, números, color). Nunca texto libre.
  const el = t as HTMLInputElement | HTMLSelectElement;
  const ok = el instanceof HTMLSelectElement || (el instanceof HTMLInputElement && ['checkbox', 'radio', 'range', 'number', 'color'].includes(el.type));
  if (!ok) return;
  const name = el.dataset.track || el.id || el.name;
  if (!name) return;
  const v: Val = el instanceof HTMLInputElement && el.type === 'checkbox' ? el.checked : el instanceof HTMLInputElement && (el.type === 'range' || el.type === 'number') ? Number(el.value) : String(el.value).slice(0, 40);
  track('option', { name, value: v });
}

function onDrop(e: DragEvent) {
  const files = [...(e.dataTransfer?.files ?? [])];
  if (!files.length) return;
  track('file_add', { count: files.length, exts: [...new Set(files.map((f) => extOf(f.name)))].join(','), size: sizeBucket(files.reduce((s, f) => s + f.size, 0)), via: 'drop' });
}

/** Resultados: cuando un aviso `role=status` pasa a éxito o a error, lo contamos (con cuánto tardó desde el último botón principal) */
function watchResults() {
  const timers = new WeakMap<Element, number>();
  new MutationObserver((muts) => {
    for (const m of muts) {
      const el = (m.target instanceof Element ? m.target : m.target.parentElement)?.closest('[role=status]');
      if (!el || !el.textContent?.trim()) continue;
      clearTimeout(timers.get(el));
      timers.set(el, window.setTimeout(() => {
        const cls = el.className;
        const outcome = /text-danger/.test(cls) ? 'error' : /text-success/.test(cls) ? 'done' : '';
        if (!outcome) return;
        track('result', { outcome, ms: lastRun ? Date.now() - lastRun : -1, area: (el as HTMLElement).id || 'status' });
        lastRun = 0;
      }, 250));
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class'] });
}

let since = Date.now(), visibleMs = 0;
function watchTime() {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') { visibleMs += Date.now() - since; if (visibleMs > 2000) track('leave', { secs: Math.min(3600, Math.round(visibleMs / 1000)) }); visibleMs = 0; }
    else since = Date.now();
  });
}

export function initStats(): void {
  if (!site() || !statsEnabled()) return;
  void flushQueue();
  window.addEventListener('online', () => void flushQueue());
  pageview();
  if (!sessionStorage.getItem('rt-stats-env')) { try { sessionStorage.setItem('rt-stats-env', '1'); } catch { /* sin sessionStorage */ } track('env', env()); }
  document.addEventListener('click', onClick, true);
  document.addEventListener('change', onChange, true);
  document.addEventListener('drop', onDrop, true);
  let searchTimer = 0;
  document.addEventListener('rt:search', ((e: CustomEvent<{ q: string; any: boolean }>) => {
    // Solo las búsquedas sin resultado (qué se busca y no existe), depuradas, cortas y tras dejar de teclear; las demás no se guardan
    clearTimeout(searchTimer);
    if (e.detail.any || e.detail.q.length < 3) return;
    searchTimer = window.setTimeout(() => track('search_empty', { q: scrub(e.detail.q.toLowerCase(), 30) }), 1500);
  }) as EventListener);
  window.addEventListener('error', (e) => reportError('error', e.message || 'error', e.filename, e.lineno));
  window.addEventListener('unhandledrejection', (e) => reportError('promise', e.reason instanceof Error ? `${e.reason.name}: ${e.reason.message}` : String(e.reason)));
  const ce = console.error.bind(console); // los errores que las herramientas atrapan y solo registran
  console.error = (...a: unknown[]) => { ce(...a); const x = a[0]; reportError('caught', x instanceof Error ? `${x.name}: ${x.message}` : typeof x === 'string' ? x : ''); };
  const nativeClick = HTMLAnchorElement.prototype.click; // descargas que crean un <a download> sin ponerlo en la página
  HTMLAnchorElement.prototype.click = function (this: HTMLAnchorElement) {
    if (this.hasAttribute('download')) { (this as unknown as { __tracked?: boolean }).__tracked = true; track('download', { ext: extOf(this.getAttribute('download') || ''), via: 'blob' }); }
    return nativeClick.call(this);
  };
  watchResults();
  watchTime();
}
