/// <reference lib="webworker" />
// Motor de imágenes en un Web Worker: un hilo aparte, para que codificar (sobre todo AVIF, que es
// lento) no congele la página. Lo usan el conversor por lotes y el editor. Todo pasa en el navegador.
//
// Flujo: archivo → ImageBitmap (decodificar) → OffscreenCanvas (redimensionar) → ImageData
//        (píxeles crudos) → codificador WebAssembly de jSquash (los de Squoosh, de Google).
// El editor manda directamente los píxeles ya editados (pixels) y se salta la decodificación.
// Cada codificador se importa dinámicamente: solo se descarga el del formato elegido.

export type Format = 'jpeg' | 'png' | 'webp' | 'avif';
export interface Job {
  id: number;
  file?: File; // conversor: el archivo original
  pixels?: ImageData; // editor: la imagen ya recortada, girada y ajustada
  format: Format;
  quality: number; // 1–100
  maxWidth: number; // 0 = sin límite
  targetBytes?: number; // peso máximo deseado (0/undefined = sin objetivo)
}
export type Result =
  | { id: number; ok: true; buffer: ArrayBuffer; width: number; height: number; quality: number; fits: boolean }
  | { id: number; ok: false; error: string };

const isHeic = (f: File) => /image\/hei[cf]/i.test(f.type) || /\.hei[cf]$/i.test(f.name);

async function decode(file: File): Promise<ImageBitmap> {
  if (isHeic(file)) {
    // Chrome y Firefox no saben leer HEIC (fotos de iPhone): se usa libheif compilado a WebAssembly.
    // "heic-to/next" es la variante que funciona dentro de un worker.
    const { heicTo } = await import('heic-to/next');
    return heicTo({ blob: file, type: 'bitmap' });
  }
  // Decodificador nativo (JPG, PNG, WebP, AVIF, GIF, BMP…). Por defecto respeta la orientación EXIF.
  return createImageBitmap(file);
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

/**
 * Peso objetivo: búsqueda binaria de la calidad MÁS ALTA cuyo archivo quepa en targetBytes.
 * Con ~6 intentos se llega a ±1 punto de calidad. PNG no tiene calidad: se codifica una vez.
 */
async function encodeToTarget(data: ImageData, format: Format, maxQuality: number, targetBytes?: number) {
  const first = await encode(data, format, maxQuality);
  if (!targetBytes || format === 'png' || first.byteLength <= targetBytes) {
    return { buffer: first, quality: maxQuality, fits: !targetBytes || first.byteLength <= targetBytes };
  }
  let lo = 1, hi = maxQuality - 1;
  let best: { buffer: ArrayBuffer; quality: number } | null = null;
  while (lo <= hi) {
    const q = Math.floor((lo + hi) / 2);
    const buf = await encode(data, format, q);
    if (buf.byteLength <= targetBytes) { best = { buffer: buf, quality: q }; lo = q + 1; } else hi = q - 1;
  }
  if (best) return { ...best, fits: true };
  // Ni con calidad 1 entra: se entrega la más liviana posible y se avisa (fits = false)
  return { buffer: await encode(data, format, 1), quality: 1, fits: false };
}

self.onmessage = async (e: MessageEvent<Job>) => {
  const { id, file, pixels, format, quality, maxWidth, targetBytes } = e.data;
  try {
    let data: ImageData;
    if (pixels) {
      data = pixels;
    } else {
      const bitmap = await decode(file!);
      let { width, height } = bitmap;
      if (maxWidth > 0 && width > maxWidth) { height = Math.round((height * maxWidth) / width); width = maxWidth; }
      const canvas = new OffscreenCanvas(width, height);
      const ctx = canvas.getContext('2d')!;
      // JPEG no tiene transparencia: sin este fondo blanco, lo transparente saldría negro
      if (format === 'jpeg') { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, width, height); }
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(bitmap, 0, 0, width, height);
      bitmap.close();
      data = ctx.getImageData(0, 0, width, height);
    }
    const out = await encodeToTarget(data, format, quality, targetBytes);
    // "transfer": el buffer se mueve al hilo principal sin copiarse
    (self as unknown as Worker).postMessage(
      { id, ok: true, buffer: out.buffer, width: data.width, height: data.height, quality: out.quality, fits: out.fits } satisfies Result,
      [out.buffer],
    );
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, ok: false, error: String((err as Error)?.message ?? err) } satisfies Result);
  }
};
