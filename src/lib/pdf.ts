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
