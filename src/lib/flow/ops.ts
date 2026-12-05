// Operaciones "sin pantalla": la lógica de las herramientas separada de su interfaz, para poder encadenarlas en un flujo.
// Cada operación declara qué tipos de archivo acepta (accepts), qué produce (produces) y qué parámetros tiene (params).
// El motor (engine.ts) y el editor de flujos (tools/flows.astro) solo leen esa declaración: agregar una operación nueva
// aquí la hace aparecer sola en el editor, con su formulario.
//
// Deuda conocida: la lógica de imágenes→PDF y PDF→imágenes está duplicada con la de sus pantallas (tools/*.astro).
// Cuando se refactoricen esas herramientas, deben llamar a estas funciones y no al revés.
import type { Kind } from '../kinds';
import { baseName, decodeImage, zipBlob } from '../files';
import { runImageJob, EXT } from '../image-client';
import { pdfLib, openForRender, renderPage } from '../pdf';

export interface Item { name: string; blob: Blob }
export type Text = { es: string; en: string };
export type Params = Record<string, string | number>;
export interface ParamDef {
  key: string; type: 'select' | 'number' | 'text'; label: Text; default: string | number;
  options?: { value: string; label: Text }[]; min?: number; max?: number; placeholder?: Text;
}
export interface Op {
  id: string; label: Text; description: Text;
  accepts: Kind[] | 'any'; produces: Kind;
  /** 'each': se aplica a cada archivo por separado · 'all': recibe todos juntos (unir, comprimir en ZIP…) */
  mode: 'each' | 'all';
  params: ParamDef[];
  run: (items: Item[], p: Params) => Promise<Item[]>;
}

const opt = (value: string, es: string, en = es) => ({ value, label: { es, en } });
const buf = async (b: Blob) => new Uint8Array(await b.arrayBuffer());
const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: 'application/pdf' });
const fileOf = (it: Item) => new File([it.blob], it.name, { type: it.blob.type });

/** "1-3, 5, 8-" → [1,2,3,5,8,…total] (páginas desde 1). Lanza Error si algo no encaja */
export function parsePages(text: string, total: number): number[] {
  const out: number[] = [];
  for (const raw of text.split(',').map((s) => s.trim()).filter(Boolean)) {
    const m = /^(\d*)\s*-\s*(\d*)$/.exec(raw) ?? /^(\d+)$/.exec(raw);
    if (!m) throw new Error(`«${raw}»`);
    const a = Number(m[1] || 1), b = m.length === 2 ? a : Number(m[2] || total);
    if (a < 1 || b > total || a > b) throw new Error(`«${raw}» (1-${total})`);
    for (let i = a; i <= b; i++) out.push(i);
  }
  if (!out.length) throw new Error('vacío');
  return out;
}

export const ops: Op[] = [
  {
    id: 'image.convert',
    label: { es: 'Convertir o achicar imagen', en: 'Convert or shrink image' },
    description: { es: 'Cambia el formato, baja el peso o el ancho. Quita la ubicación GPS y demás metadatos.', en: 'Change the format, lower the weight or width. Removes the GPS location and other metadata.' },
    accepts: ['image'], produces: 'image', mode: 'each',
    params: [
      { key: 'format', type: 'select', label: { es: 'Formato', en: 'Format' }, default: 'jpeg', options: [opt('jpeg', 'JPG'), opt('png', 'PNG'), opt('webp', 'WebP'), opt('avif', 'AVIF')] },
      { key: 'quality', type: 'number', label: { es: 'Calidad (1-100)', en: 'Quality (1-100)' }, default: 80, min: 1, max: 100 },
      { key: 'maxWidth', type: 'number', label: { es: 'Ancho máximo en px (0 = original)', en: 'Max width in px (0 = original)' }, default: 0, min: 0, max: 20000 },
      { key: 'targetKB', type: 'number', label: { es: 'Peso máximo en KB (0 = sin límite)', en: 'Max weight in KB (0 = no limit)' }, default: 0, min: 0, max: 100000 },
    ],
    async run(items, p) {
      const format = String(p.format) as keyof typeof EXT;
      const out: Item[] = [];
      for (const it of items) {
        const r = await runImageJob({ file: fileOf(it), format, quality: Number(p.quality), maxWidth: Number(p.maxWidth), targetBytes: Number(p.targetKB) * 1024 || undefined });
        if (!r.ok) throw new Error(`${it.name}: ${r.error}`);
        out.push({ name: `${baseName(it.name)}.${EXT[format]}`, blob: new Blob([r.buffer], { type: `image/${format}` }) });
      }
      return out;
    },
  },
  {
    id: 'images.toPdf',
    label: { es: 'Imágenes a un PDF', en: 'Images to one PDF' },
    description: { es: 'Junta todas las imágenes en un solo PDF, una por página.', en: 'Put all the images into a single PDF, one per page.' },
    accepts: ['image'], produces: 'pdf', mode: 'all',
    params: [
      { key: 'size', type: 'select', label: { es: 'Página', en: 'Page' }, default: 'a4', options: [opt('a4', 'A4'), opt('letter', 'Carta', 'Letter'), opt('fit', 'Igual a la imagen', 'Same as image')] },
      { key: 'margin', type: 'select', label: { es: 'Margen', en: 'Margin' }, default: '0', options: [opt('0', 'Sin margen', 'None'), opt('18', 'Pequeño', 'Small'), opt('36', 'Grande', 'Large')] },
    ],
    async run(items, p) {
      const { PDFDocument } = await pdfLib();
      const doc = await PDFDocument.create();
      const SIZES: Record<string, [number, number]> = { a4: [595.28, 841.89], letter: [612, 792] };
      const margin = Number(p.margin);
      for (const it of items) {
        const bmp = await decodeImage(fileOf(it));
        const s = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
        const c = new OffscreenCanvas(Math.round(bmp.width * s), Math.round(bmp.height * s));
        const ctx = c.getContext('2d')!;
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); // pdf-lib solo inserta JPG/PNG: se pasa a JPG con fondo blanco
        ctx.drawImage(bmp, 0, 0, c.width, c.height); bmp.close();
        const jpg = await doc.embedJpg(await buf(await c.convertToBlob({ type: 'image/jpeg', quality: 0.9 })));
        const [pw, ph] = String(p.size) === 'fit' ? [jpg.width * 0.75 + margin * 2, jpg.height * 0.75 + margin * 2] : SIZES[String(p.size)];
        const page = doc.addPage([pw, ph]);
        const k = Math.min((pw - margin * 2) / jpg.width, (ph - margin * 2) / jpg.height);
        page.drawImage(jpg, { x: (pw - jpg.width * k) / 2, y: (ph - jpg.height * k) / 2, width: jpg.width * k, height: jpg.height * k });
      }
      return [{ name: 'imagenes.pdf', blob: pdfBlob(await doc.save()) }];
    },
  },
  {
    id: 'pdf.merge',
    label: { es: 'Unir PDF', en: 'Merge PDFs' },
    description: { es: 'Junta todos los PDF en uno, en el orden en que llegan.', en: 'Combine all the PDFs into one, in the order they arrive.' },
    accepts: ['pdf'], produces: 'pdf', mode: 'all', params: [],
    async run(items) {
      const { PDFDocument } = await pdfLib();
      const out = await PDFDocument.create();
      for (const it of items) {
        const src = await PDFDocument.load(await buf(it.blob));
        for (const pg of await out.copyPages(src, src.getPageIndices())) out.addPage(pg);
      }
      return [{ name: 'unido.pdf', blob: pdfBlob(await out.save()) }];
    },
  },
  {
    id: 'pdf.extract',
    label: { es: 'Extraer páginas', en: 'Extract pages' },
    description: { es: 'Se queda solo con las páginas que indiques, por ejemplo 1-3, 5, 8-.', en: 'Keeps only the pages you choose, for example 1-3, 5, 8-.' },
    accepts: ['pdf'], produces: 'pdf', mode: 'each',
    params: [{ key: 'pages', type: 'text', label: { es: 'Páginas', en: 'Pages' }, default: '1', placeholder: { es: 'Ej.: 1-3, 5, 8-', en: 'E.g. 1-3, 5, 8-' } }],
    async run(items, p) {
      const { PDFDocument } = await pdfLib();
      const out: Item[] = [];
      for (const it of items) {
        const src = await PDFDocument.load(await buf(it.blob));
        const pages = parsePages(String(p.pages), src.getPageCount());
        const doc = await PDFDocument.create();
        for (const pg of await doc.copyPages(src, pages.map((n) => n - 1))) doc.addPage(pg);
        out.push({ name: `${baseName(it.name)}-paginas.pdf`, blob: pdfBlob(await doc.save()) });
      }
      return out;
    },
  },
  {
    id: 'pdf.rotate',
    label: { es: 'Girar todas las páginas', en: 'Rotate all pages' },
    description: { es: 'Gira todas las páginas del PDF.', en: 'Rotates every page of the PDF.' },
    accepts: ['pdf'], produces: 'pdf', mode: 'each',
    params: [{ key: 'angle', type: 'select', label: { es: 'Giro', en: 'Rotation' }, default: '90', options: [opt('90', '90° a la derecha', '90° clockwise'), opt('180', '180°'), opt('270', '90° a la izquierda', '90° counter-clockwise')] }],
    async run(items, p) {
      const { PDFDocument, degrees } = await pdfLib();
      const out: Item[] = [];
      for (const it of items) {
        const doc = await PDFDocument.load(await buf(it.blob));
        for (const pg of doc.getPages()) pg.setRotation(degrees((pg.getRotation().angle + Number(p.angle)) % 360));
        out.push({ name: `${baseName(it.name)}-girado.pdf`, blob: pdfBlob(await doc.save()) });
      }
      return out;
    },
  },
  {
    id: 'pdf.splitEvery',
    label: { es: 'Dividir cada N páginas', en: 'Split every N pages' },
    description: { es: 'Parte el PDF en varios archivos de N páginas.', en: 'Splits the PDF into several files of N pages.' },
    accepts: ['pdf'], produces: 'pdf', mode: 'each',
    params: [{ key: 'n', type: 'number', label: { es: 'Páginas por archivo', en: 'Pages per file' }, default: 10, min: 1, max: 5000 }],
    async run(items, p) {
      const { PDFDocument } = await pdfLib();
      const n = Math.max(1, Number(p.n)), out: Item[] = [];
      for (const it of items) {
        const src = await PDFDocument.load(await buf(it.blob));
        const total = src.getPageCount();
        for (let from = 0, part = 1; from < total; from += n, part++) {
          const doc = await PDFDocument.create();
          const idx = Array.from({ length: Math.min(n, total - from) }, (_, i) => from + i);
          for (const pg of await doc.copyPages(src, idx)) doc.addPage(pg);
          out.push({ name: `${baseName(it.name)}-parte-${String(part).padStart(2, '0')}.pdf`, blob: pdfBlob(await doc.save()) });
        }
      }
      return out;
    },
  },
  {
    id: 'pdf.toImages',
    label: { es: 'PDF a imágenes', en: 'PDF to images' },
    description: { es: 'Convierte cada página en una imagen.', en: 'Turns each page into an image.' },
    accepts: ['pdf'], produces: 'image', mode: 'each',
    params: [
      { key: 'format', type: 'select', label: { es: 'Formato', en: 'Format' }, default: 'jpeg', options: [opt('jpeg', 'JPG'), opt('png', 'PNG')] },
      { key: 'dpi', type: 'select', label: { es: 'Resolución', en: 'Resolution' }, default: '150', options: [opt('72', 'Pantalla (72 ppp)', 'Screen (72 dpi)'), opt('150', 'Buena (150 ppp)', 'Good (150 dpi)'), opt('300', 'Impresión (300 ppp)', 'Print (300 dpi)')] },
    ],
    async run(items, p) {
      const out: Item[] = [], format = String(p.format);
      for (const it of items) {
        const doc = await openForRender(await it.blob.arrayBuffer());
        for (let n = 1; n <= doc.numPages; n++) {
          const canvas = await renderPage(doc, n, Number(p.dpi) / 72);
          const blob = await new Promise<Blob>((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('canvas'))), `image/${format}`, 0.9));
          out.push({ name: `${baseName(it.name)}-p${String(n).padStart(3, '0')}.${format === 'jpeg' ? 'jpg' : 'png'}`, blob });
        }
        doc.loadingTask.destroy();
      }
      return out;
    },
  },
  {
    id: 'file.zip',
    label: { es: 'Empaquetar en un ZIP', en: 'Pack into a ZIP' },
    description: { es: 'Mete todos los archivos en un solo ZIP.', en: 'Puts all the files into a single ZIP.' },
    accepts: 'any', produces: 'zip', mode: 'all', params: [],
    async run(items) {
      const zip = await zipBlob(await Promise.all(items.map(async (it) => ({ name: it.name, data: await buf(it.blob) }))));
      return [{ name: 'archivos.zip', blob: zip }];
    },
  },
];

export const opById = (id: string) => ops.find((o) => o.id === id);
