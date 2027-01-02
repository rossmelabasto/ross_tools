// Puente con la app Android (Capacitor). En el navegador no hace nada: todo aquí cuelga de `isNative()`.
// El WebView de Android NO descarga enlaces blob: ni archivos con <a download>, así que en la app los resultados se
// guardan en la caché y se abre la hoja «Compartir» (de ahí el usuario elige Guardar en Drive/Archivos, WhatsApp, etc.).
export const isNative = (): boolean => typeof window !== 'undefined' && Boolean((window as any).Capacitor?.isNativePlatform?.());

const toBase64 = (blob: Blob) => new Promise<string>((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] ?? '');
  r.onerror = () => reject(r.error);
  r.readAsDataURL(blob);
});

export async function nativeSave(blob: Blob, name: string): Promise<void> {
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([import('@capacitor/filesystem'), import('@capacitor/share')]);
  const safe = name.replace(/[^\w.\-() ]+/g, '_');
  const { uri } = await Filesystem.writeFile({ path: safe, data: await toBase64(blob), directory: Directory.Cache });
  await Share.share({ title: safe, url: uri, dialogTitle: safe });
  const { track, extOf } = await import('./stats');
  track('download', { ext: extOf(safe), via: 'share-sheet' }); // estadísticas: solo la extensión
}

/** Captura en toda la app los enlaces `<a download href="blob:…">` (varias herramientas los crean a mano) y los manda a nativeSave */
export function interceptDownloads(): void {
  if (!isNative()) return;
  document.addEventListener('click', async (e) => {
    const a = (e.target as HTMLElement).closest?.('a[download]') as HTMLAnchorElement | null;
    if (!a || !a.href.startsWith('blob:')) return;
    e.preventDefault();
    try { await nativeSave(await (await fetch(a.href)).blob(), a.download || 'archivo'); } catch (err) { console.error(err); }
  }, true);
}

const UPDATE_TEXT = {
  es: (v: string) => ['Hay una versión nueva (' + v + ').', 'Actualizar', 'Luego'],
  en: (v: string) => ['A new version is available (' + v + ').', 'Update', 'Later'],
};
const cmp = (a: string, b: string) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) - (y[i] || 0); return 0; };

/**
 * Solo en la app: al abrir pregunta a tools.rossmel.com/version.json y, si hay una versión mayor que la instalada,
 * muestra un aviso con enlace al APK. La app lleva el sitio dentro, así que sin esto un cambio solo llegaría con la
 * actualización de F-Droid (que, si el usuario la tiene instalada desde ahí, ya avisa por su cuenta).
 * Falla en silencio sin conexión. Si el usuario dice «Luego», no vuelve a avisar de esa versión.
 */
export async function checkUpdate(): Promise<void> {
  if (!isNative()) return;
  try {
    const mine = document.body.dataset.appVersion || '0.0.0';
    const r = await fetch('https://tools.rossmel.com/version.json', { cache: 'no-store' });
    const remote = (await r.json()) as { version: string; download: string };
    if (cmp(remote.version, mine) <= 0 || localStorage.getItem('rt-update-skip') === remote.version) return;
    const [msg, yes, no] = UPDATE_TEXT[document.documentElement.lang === 'en' ? 'en' : 'es'](remote.version);
    const bar = document.createElement('div');
    bar.setAttribute('role', 'status');
    bar.className = 'fixed inset-x-3 bottom-3 z-50 flex items-center gap-3 rounded-xl border border-line bg-bg-2 p-3 text-sm shadow-lg';
    const text = document.createElement('span'); text.className = 'flex-1'; text.textContent = msg;
    const go = document.createElement('a'); go.href = remote.download; go.target = '_blank'; go.rel = 'noopener'; go.className = 'btn-primary'; go.textContent = yes;
    const skip = document.createElement('button'); skip.type = 'button'; skip.className = 'underline text-muted'; skip.textContent = no;
    skip.onclick = () => { localStorage.setItem('rt-update-skip', remote.version); bar.remove(); };
    bar.append(text, go, skip);
    document.body.append(bar);
  } catch { /* sin conexión: no pasa nada */ }
}

/**
 * El servidor local de Capacitor no resuelve «/ruta/» a «/ruta/index.html»: devuelve la portada (modo SPA). Como el sitio es
 * multipágina, dentro de la app hay que pedir el index.html explícito. `appPath` lo añade; `interceptNavigation` lo aplica a
 * todos los enlaces internos (herramientas, cambio de idioma, tarjetas) sin tocar el sitio web.
 */
export const appPath = (path: string): string => {
  if (!isNative() || !path.startsWith('/')) return path;
  const [base, rest] = [path.split(/[?#]/)[0], path.slice(path.split(/[?#]/)[0].length)];
  if (base === '/' || /\.[a-z0-9]+$/i.test(base)) return path; // la raíz y los archivos con extensión ya se sirven bien
  return base.replace(/\/?$/, '/index.html') + rest;
};

export function interceptNavigation(): void {
  if (!isNative()) return;
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
    const a = (e.target as HTMLElement).closest?.('a[href]') as HTMLAnchorElement | null;
    if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self') || a.origin !== location.origin) return;
    const next = appPath(a.pathname) + a.search + a.hash;
    if (next === a.pathname + a.search + a.hash) return;
    e.preventDefault();
    location.href = next;
  });
}

/**
 * Destino de «Compartir» (ver ShareTargetPlugin.java): cuando otra app comparte un archivo con la app, Android avisa con el
 * evento «shared» y una lista de archivos ya copiados a la caché. Se leen con fetch (convertFileSrc), se dejan en la bandeja
 * de entrada (la misma que usa la zona de soltar) y se abre la portada con ?shared=1, que los muestra con sus herramientas.
 */
export async function initShareTarget(): Promise<void> {
  if (!isNative()) return;
  const { registerPlugin, Capacitor } = await import('@capacitor/core');
  const { putInbox } = await import('./inbox');
  const ShareTarget = registerPlugin<{ addListener: (e: string, cb: (d: { files: { name: string; type: string; path: string }[] }) => void) => Promise<unknown> }>('ShareTarget');
  await ShareTarget.addListener('shared', async ({ files }) => {
    try {
      const got = await Promise.all(files.map(async (f) => {
        const blob = await (await fetch(Capacitor.convertFileSrc('file://' + f.path))).blob();
        return new File([blob], f.name, { type: f.type || blob.type });
      }));
      await putInbox(got);
      const { track, extOf, sizeBucket } = await import('./stats');
      track('file_add', { count: got.length, exts: [...new Set(got.map((f) => extOf(f.name)))].join(','), size: sizeBucket(got.reduce((n, f) => n + f.size, 0)), via: 'share' });
      location.href = '/?shared=1';
    } catch (err) { console.error(err); }
  });
}
