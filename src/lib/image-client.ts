// Cliente del worker de imágenes: una sola instancia por página, con promesas en vez de mensajes.
import type { Job, Result } from './image-worker';

let worker: Worker | null = null;
const pending = new Map<number, (r: Result) => void>();
let nextId = 0;

export function runImageJob(job: Omit<Job, 'id'>): Promise<Result> {
  if (!worker) {
    // Vite empaqueta el worker como un archivo aparte (formato ES, ver astro.config.mjs)
    worker = new Worker(new URL('./image-worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (e: MessageEvent<Result>) => { pending.get(e.data.id)?.(e.data); pending.delete(e.data.id); };
  }
  return new Promise((resolve) => {
    const id = nextId++;
    pending.set(id, resolve);
    worker!.postMessage({ ...job, id });
  });
}

const nf = () => new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 1 });
export const formatBytes = (b: number) => (b < 1024 * 1024 ? `${nf().format(b / 1024)} KB` : `${nf().format(b / 1024 / 1024)} MB`);
export const EXT = { jpeg: 'jpg', png: 'png', webp: 'webp', avif: 'avif' } as const;
export const MIME = { jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', avif: 'image/avif' } as const;
