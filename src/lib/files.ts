import { isNative, nativeSave } from './native';
// Utilidades de archivos compartidas por las herramientas de PDF e imágenes.

/** Descarga un Blob con un nombre: crea un enlace temporal y lo libera después */
export function downloadBlob(blob: Blob, name: string) {
  if (isNative()) { nativeSave(blob, name).catch((e) => console.error(e)); return; } // en la app Android no hay descargas de blob: se comparte
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
}

/** ZIP sin recompresión (level 0): PDF e imágenes ya vienen comprimidos. fflate se carga solo al usarlo */
export async function zipBlob(files: { name: string; data: Uint8Array }[]): Promise<Blob> {
  const { zipSync } = await import('fflate');
  const used = new Set<string>();
  const entries: Record<string, [Uint8Array, { level: 0 }]> = {};
  for (const f of files) {
    let name = f.name, n = 1;
    while (used.has(name)) name = f.name.replace(/(\.\w+)?$/, `-${n++}$1`); // nombres repetidos
    used.add(name);
    entries[name] = [f.data, { level: 0 }];
  }
  const zip = zipSync(entries);
  return new Blob([zip.buffer as ArrayBuffer], { type: 'application/zip' });
}

export const baseName = (name: string) => name.replace(/\.[^.]+$/, '') || 'archivo';
export const isHeic = (f: File) => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);

/** Decodifica una imagen (también HEIC del iPhone) a ImageBitmap, respetando la orientación EXIF */
export async function decodeImage(file: File): Promise<ImageBitmap> {
  if (isHeic(file)) return (await import('heic-to')).heicTo({ blob: file, type: 'bitmap' });
  return createImageBitmap(file);
}
