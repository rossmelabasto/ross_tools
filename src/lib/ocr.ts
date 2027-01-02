// OCR (imagen o PDF a texto) con Tesseract compilado a WebAssembly, 100 % en el navegador.
// Todo se sirve desde este mismo sitio (/ocr/): el worker, el motor (.wasm.js) y los idiomas (español e inglés, "best_int").
// Los archivos se copian de node_modules (tesseract.js/dist/worker.min.js, tesseract.js-core, @tesseract.js-data/*).
import { isNative } from './native';
export type OcrLang = 'spa' | 'eng' | 'spa+eng';

// ¿El navegador entiende WebAssembly SIMD? (el motor con SIMD es bastante más rápido; si no, el sin SIMD)
const hasSimd = () => WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11]));

let worker: { lang: string; w: Promise<any> } | null = null;
let onStatus: ((status: string, progress: number) => void) | undefined;

/** Worker de Tesseract para ese idioma; se reutiliza mientras no cambie */
async function getWorker(lang: OcrLang) {
  if (worker?.lang === lang) return worker.w;
  await worker?.w.then((w) => w.terminate()).catch(() => {});
  const { createWorker } = await import('tesseract.js');
  const w = createWorker(lang, 1, { // 1 = solo el motor LSTM
    workerPath: '/ocr/worker.min.js',
    corePath: hasSimd() ? '/ocr/tesseract-core-simd-lstm.wasm.js' : '/ocr/tesseract-core-lstm.wasm.js',
    langPath: '/ocr',
    // El empaquetado de Android descomprime los .gz de los assets: en la app los idiomas se llaman eng.traineddata, sin .gz
    gzip: !isNative(),
    workerBlobURL: false,
    logger: (m: { status: string; progress: number }) => onStatus?.(m.status, m.progress),
  });
  worker = { lang, w };
  w.catch(() => { if (worker?.w === w) worker = null; });
  return w;
}

export interface OcrPage { text: string; confidence: number; pdf?: Uint8Array }

/** Reconoce una imagen (canvas, blob…). Con pdf=true devuelve también un PDF de una página con el texto invisible encima */
export async function recognize(input: HTMLCanvasElement | Blob, lang: OcrLang, withPdf: boolean, status?: (s: string, p: number) => void): Promise<OcrPage> {
  onStatus = status;
  const w = await getWorker(lang);
  const { data } = await w.recognize(input, {}, { text: true, pdf: withPdf });
  return { text: data.text as string, confidence: data.confidence as number, pdf: withPdf && data.pdf ? new Uint8Array(data.pdf) : undefined };
}

export async function stopOcr() {
  const w = worker; worker = null;
  await w?.w.then((x) => x.terminate()).catch(() => {});
}
