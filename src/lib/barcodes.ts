// Lectura de QR y códigos de barras con zxing-cpp compilado a WebAssembly (zxing-wasm), sin subir nada.
// El .wasm (/ort/zxing_reader.wasm) se sirve desde este mismo sitio en vez de la CDN por defecto.
import { prepareZXingModule, readBarcodes } from 'zxing-wasm/reader';

let ready = false;
function init() {
  if (ready) return;
  prepareZXingModule({ overrides: { locateFile: (path: string, prefix: string) => (path.endsWith('.wasm') ? '/ort/zxing_reader.wasm' : prefix + path) } });
  ready = true;
}

export interface Code { text: string; format: string }

/** Lee todos los códigos que haya en una imagen (Blob o ImageData) */
export async function readCodes(input: Blob | ImageData): Promise<Code[]> {
  init();
  const found = await readBarcodes(input, { tryHarder: true, maxNumberOfSymbols: 20 });
  const seen = new Set<string>();
  return found.filter((r) => r.isValid && r.text && !seen.has(r.format + r.text) && seen.add(r.format + r.text)).map((r) => ({ text: r.text, format: r.format }));
}
