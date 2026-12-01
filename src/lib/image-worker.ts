/// <reference lib="webworker" />
// Conversor de imágenes en un Web Worker: un hilo aparte, para que codificar (sobre todo AVIF,
// que es lento) no congele la página. Todo pasa en el navegador; nada se sube a ningún servidor.
//
// Flujo: archivo → ImageBitmap (decodificar) → OffscreenCanvas (redimensionar) → ImageData
//        (píxeles crudos) → codificador WebAssembly de jSquash (los de Squoosh, de Google).
// Cada codificador se importa dinámicamente: solo se descarga el del formato elegido.

export type Format = 'jpeg' | 'png' | 'webp' | 'avif';
export interface Job { id: number; file: File; format: Format; quality: number; maxWidth: number }
export type Result =
  | { id: number; ok: true; buffer: ArrayBuffer; width: number; height: number }
  | { id: number; ok: false; error: string };

const isHeic = (f: File) => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);

async function decode(file: File): Promise<ImageBitmap> {
  if (isHeic(file)) {
    // Chrome y Firefox no saben leer HEIC (fotos de iPhone): se usa libheif compilado a WebAssembly.
    // "heic-to/next" es la variante que funciona dentro de un worker.
    const { heicTo } = await import('heic-to/next');
    return heicTo({ blob: file, type: 'bitmap' });
  }
  return createImageBitmap(file); // decodificador nativo del navegador (JPG, PNG, WebP, AVIF, GIF, BMP…)
}

async function encode(data: ImageData, format: Format, quality: number): Promise<ArrayBuffer> {
  switch (format) {
    case 'jpeg': return (await import('@jsquash/jpeg/encode')).default(data, { quality }); // MozJPEG
    case 'webp': return (await import('@jsquash/webp/encode')).default(data, { quality });
    // AVIF: speed 6 es un equilibrio razonable entre tiempo de codificación y peso final (0 = lentísimo)
    case 'avif': return (await import('@jsquash/avif/encode')).default(data, { quality, speed: 6 });
    // PNG no tiene calidad (es sin pérdida): OxiPNG lo comprime al máximo sin cambiar un píxel
    case 'png': return (await import('@jsquash/oxipng/optimise')).default(data, { level: 2 });
  }
}

self.onmessage = async (e: MessageEvent<Job>) => {
  const { id, file, format, quality, maxWidth } = e.data;
  try {
    const bitmap = await decode(file);
    let { width, height } = bitmap;
    if (maxWidth > 0 && width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }

    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d')!;
    // JPEG no tiene transparencia: sin este fondo blanco, lo transparente saldría negro
    if (format === 'jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height); }
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, width, height);
    bitmap.close();

    const buffer = await encode(ctx.getImageData(0, 0, width, height), format, quality);
    // "transfer": el buffer se mueve al hilo principal sin copiarse
    (self as unknown as Worker).postMessage({ id, ok: true, buffer, width, height } satisfies Result, [buffer]);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, ok: false, error: String((err as Error)?.message ?? err) } satisfies Result);
  }
};
