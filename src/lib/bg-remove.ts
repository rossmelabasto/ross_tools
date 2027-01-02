// Quitar el fondo de una imagen con IA, 100 % en el navegador (onnxruntime-web, sin subir nada).
// Dos modelos chicos y de licencia Apache-2.0, alojados en /models/:
//   · person  → MODNet (matting de retratos), entrada de tamaño libre (múltiplo de 32), salida = máscara alfa 0..1
//   · object  → U²-Net ligero (u2netp), entrada fija 320×320, salida = mapa de saliencia que se normaliza
// El motor de ORT y su .wasm están en /ort/ (copiados de node_modules/onnxruntime-web/dist).
// Sin hilos (numThreads = 1): no exige aislamiento de origen (COOP/COEP) y va bien con estos modelos chicos.
import { decodeImage } from './files';

export type BgModel = 'person' | 'object';
const MODEL_URL: Record<BgModel, string> = { person: '/models/modnet.onnx', object: '/models/u2netp.onnx' };

type Ort = any; // tipos de ORT: no vale la pena traerlos para un import dinámico por URL
let ortP: Promise<Ort> | null = null;
const sessions: Partial<Record<BgModel, Promise<any>>> = {};

const loadOrt = () => (ortP ??= (async () => {
  const url = '/ort/ort.wasm.min.js'; // por variable: es un archivo de public/, no un módulo que Vite deba empaquetar
  const ort = await import(/* @vite-ignore */ url);
  // Los .mjs del motor van renombrados a .js: así cualquier servidor (incluido el de la app Android) los sirve con tipo JavaScript
  ort.env.wasm.wasmPaths = { mjs: '/ort/ort-wasm-simd-threaded.js', wasm: '/ort/ort-wasm-simd-threaded.wasm' };
  ort.env.wasm.numThreads = 1;
  return ort;
})());

/** Descarga el modelo avisando del avance (0..1) */
async function fetchModel(url: string, onProgress?: (p: number) => void): Promise<Uint8Array> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`model ${res.status}`);
  const total = Number(res.headers.get('content-length')) || 0;
  if (!res.body || !total) return new Uint8Array(await res.arrayBuffer());
  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); got += value.length;
    onProgress?.(Math.min(1, got / total));
  }
  const out = new Uint8Array(got);
  let o = 0;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return out;
}

const session = (model: BgModel, onProgress?: (p: number) => void) => (sessions[model] ??= (async () => {
  const ort = await loadOrt();
  const bytes = await fetchModel(MODEL_URL[model], onProgress);
  return ort.InferenceSession.create(bytes, { executionProviders: ['wasm'] });
})().catch((e) => { delete sessions[model]; throw e; }));

/** Pasa la imagen al tamaño del modelo y la convierte a tensor CHW normalizado */
function toTensor(bmp: ImageBitmap, w: number, h: number, mean: number[], std: number[], maxDiv: boolean) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, w, h);
  const px = ctx.getImageData(0, 0, w, h).data;
  let max = 255; // los píxeles van de 0 a 255; MODNet espera (x/255 - 0.5) / 0.5
  if (maxDiv) { max = 0; for (let i = 0; i < px.length; i += 4) max = Math.max(max, px[i], px[i + 1], px[i + 2]); max = max || 1; }
  const n = w * h, out = new Float32Array(3 * n);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) out[k * n + i] = (px[i * 4 + k] / max - mean[k]) / std[k];
  return out;
}

/** Devuelve la máscara (0..1) del modelo, de w×h */
async function predict(bmp: ImageBitmap, model: BgModel, onProgress?: (p: number) => void) {
  const sess = await session(model, onProgress);
  const ort = await loadOrt();
  if (model === 'person') {
    // Lado corto a 512 (y el largo a 1024 como máximo), redondeado a múltiplos de 32
    const k = Math.min(512 / Math.min(bmp.width, bmp.height), 1024 / Math.max(bmp.width, bmp.height));
    const w = Math.max(32, Math.round((bmp.width * k) / 32) * 32), h = Math.max(32, Math.round((bmp.height * k) / 32) * 32);
    const input = toTensor(bmp, w, h, [0.5, 0.5, 0.5], [0.5, 0.5, 0.5], false);
    const res = await sess.run({ [sess.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, h, w]) });
    return { mask: res[sess.outputNames[0]].data as Float32Array, w, h };
  }
  const input = toTensor(bmp, 320, 320, [0.485, 0.456, 0.406], [0.229, 0.224, 0.225], true);
  const res = await sess.run({ [sess.inputNames[0]]: new ort.Tensor('float32', input, [1, 3, 320, 320]) });
  const d = res[sess.outputNames[0]].data as Float32Array;
  let lo = Infinity, hi = -Infinity;
  for (const v of d) { if (v < lo) lo = v; if (v > hi) hi = v; }
  const mask = new Float32Array(d.length);
  for (let i = 0; i < d.length; i++) mask[i] = (d[i] - lo) / (hi - lo || 1);
  return { mask, w: 320, h: 320 };
}

/** Quita el fondo: devuelve un canvas del tamaño original con el fondo transparente */
export async function removeBackground(file: File, model: BgModel, onProgress?: (p: number) => void): Promise<HTMLCanvasElement> {
  const bmp = await decodeImage(file);
  const { mask, w, h } = await predict(bmp, model, onProgress);
  // La máscara se dibuja chica y se estira al tamaño original con suavizado: así los bordes salen suaves
  const m = document.createElement('canvas');
  m.width = w; m.height = h;
  const mctx = m.getContext('2d')!;
  const img = mctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    // Curva suave: limpia el halo gris de los bordes sin endurecerlos
    const a = Math.min(1, Math.max(0, (mask[i] - 0.08) / 0.84));
    img.data[i * 4 + 3] = Math.round(a * a * (3 - 2 * a) * 255);
  }
  mctx.putImageData(img, 0, 0);
  const out = document.createElement('canvas');
  out.width = bmp.width; out.height = bmp.height;
  const ctx = out.getContext('2d')!;
  ctx.drawImage(bmp, 0, 0);
  ctx.globalCompositeOperation = 'destination-in';
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(m, 0, 0, bmp.width, bmp.height);
  return out;
}

/** Pone un color de fondo detrás (o deja transparente si color es null) */
export function withBackground(src: HTMLCanvasElement, color: string | null): HTMLCanvasElement {
  if (!color) return src;
  const c = document.createElement('canvas');
  c.width = src.width; c.height = src.height;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = color; ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(src, 0, 0);
  return c;
}
