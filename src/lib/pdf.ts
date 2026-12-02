// Carga diferida de las librerías de PDF: solo se descargan en las páginas que las usan.
//  - pdf-lib (MIT): crea y modifica PDF (unir, copiar, girar, quitar páginas, insertar imágenes).
//  - pdf.js (Apache-2.0, de Mozilla, el visor de Firefox): DIBUJA páginas en un canvas
//    (miniaturas y PDF → imágenes). pdf-lib no sabe dibujar, pdf.js no sabe editar.
import type { PDFDocumentProxy } from 'pdfjs-dist';

export const pdfLib = () => import('pdf-lib');

let pdfjsReady: Promise<typeof import('pdfjs-dist')> | null = null;
export function pdfjs() {
  pdfjsReady ??= (async () => {
    const lib = await import('pdfjs-dist');
    // pdf.js interpreta el PDF en su propio Web Worker; "?url" le pide a Vite la ruta del archivo
    lib.GlobalWorkerOptions.workerSrc = (await import('pdfjs-dist/build/pdf.worker.min.mjs?url')).default;
    return lib;
  })();
  return pdfjsReady;
}

export async function openForRender(data: ArrayBuffer): Promise<PDFDocumentProxy> {
  const lib = await pdfjs();
  // pdf.js se queda con el buffer (lo transfiere a su worker): se le pasa una copia
  return lib.getDocument({ data: new Uint8Array(data.slice(0)) }).promise;
}

/**
 * Dibuja la página n (desde 1) en un canvas nuevo.
 * scale: 1 = 72 ppp (puntos PDF); 150 ppp = 150/72.
 */
export async function renderPage(doc: PDFDocumentProxy, n: number, scale: number, background = '#ffffff') {
  const page = await doc.getPage(n);
  const viewport = page.getViewport({ scale });
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(viewport.width));
  canvas.height = Math.max(1, Math.floor(viewport.height));
  await page.render({ canvas, viewport, background }).promise;
  page.cleanup();
  return canvas;
}

/** Escala para que la página quepa en `px` de ancho (miniaturas) */
export async function thumbScale(doc: PDFDocumentProxy, n: number, px: number) {
  const page = await doc.getPage(n);
  return px / page.getViewport({ scale: 1 }).width;
}

/** Mensaje entendible para los errores típicos al abrir un PDF */
export function pdfError(err: unknown, en: boolean) {
  const msg = String((err as Error)?.message ?? err);
  if (/encrypt|password/i.test(msg)) return en ? 'This PDF is password-protected.' : 'Este PDF está protegido con contraseña.';
  if (/invalid|parse|header/i.test(msg)) return en ? 'This file does not look like a valid PDF.' : 'Este archivo no parece un PDF válido.';
  return (en ? 'Could not open the PDF: ' : 'No se pudo abrir el PDF: ') + msg;
}

export interface OutlineEntry { title: string; level: number; page: number }

/**
 * Marcadores del PDF (el índice lateral de los visores), aplanados en orden, con su nivel (1 = capítulos)
 * y la página (desde 1) a la que apuntan. Los que no apuntan a una página se saltan.
 */
export async function readOutline(doc: PDFDocumentProxy): Promise<OutlineEntry[]> {
  const out: OutlineEntry[] = [];
  type Node = { title: string; dest: unknown; items?: Node[] };
  const walk = async (nodes: Node[], level: number) => {
    for (const node of nodes) {
      try {
        const dest = typeof node.dest === 'string' ? await doc.getDestination(node.dest) : (node.dest as unknown[] | null);
        const target = dest?.[0];
        const index = typeof target === 'number' ? target : target ? await doc.getPageIndex(target as { num: number; gen: number }) : -1;
        if (index >= 0) out.push({ title: node.title.replace(/\s+/g, ' ').trim(), level, page: index + 1 });
      } catch { /* destino roto: se ignora */ }
      if (node.items?.length) await walk(node.items, level + 1);
    }
  };
  const tree = (await doc.getOutline()) as Node[] | null;
  if (tree?.length) await walk(tree, 1);
  return out;
}

/** Líneas de texto de la página n (desde 1), agrupando los fragmentos que pdf.js entrega por su altura */
export async function pageLines(doc: PDFDocumentProxy, n: number): Promise<string[]> {
  const page = await doc.getPage(n);
  const content = await page.getTextContent();
  const lines: string[] = [];
  let current = '', y = Number.NaN;
  for (const item of content.items) {
    if (!('str' in item)) continue;
    const itemY = item.transform[5];
    if (current && Math.abs(itemY - y) > 2) { lines.push(current); current = ''; }
    current += item.str;
    y = itemY;
    if (item.hasEOL) { lines.push(current); current = ''; }
  }
  if (current) lines.push(current);
  page.cleanup();
  return lines;
}
