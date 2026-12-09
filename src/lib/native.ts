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
