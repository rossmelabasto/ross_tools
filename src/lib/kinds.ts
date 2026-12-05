// Detección del tipo de archivo por sus primeros bytes ("magic bytes") y, cuando eso no alcanza, por la extensión.
// Un .docx, un .xlsx y un .zip empiezan igual (son ZIP): ahí manda la extensión.
// Lo usan la zona de soltar de la portada (sugerir herramientas) y los flujos (comprobar que los pasos encajan).

export type Kind = 'image' | 'pdf' | 'doc' | 'sheet' | 'slides' | 'text' | 'zip' | 'other';

const ext = (name: string) => name.split('.').pop()?.toLowerCase() ?? '';
const startsWith = (b: Uint8Array, sig: number[], at = 0) => sig.every((v, i) => b[at + i] === v);
const ascii = (b: Uint8Array, from: number, to: number) => String.fromCharCode(...b.slice(from, to));

const DOC = ['doc', 'docx', 'odt', 'rtf'];
const SHEET = ['xls', 'xlsx', 'ods'];
const SLIDES = ['ppt', 'pptx', 'odp'];
const TEXT = ['txt', 'md', 'json', 'csv', 'tsv', 'html', 'css', 'js', 'ts', 'xml', 'yaml', 'yml', 'log', 'sql', 'svg'];

export async function detectKind(file: File): Promise<Kind> {
  const b = new Uint8Array(await file.slice(0, 32).arrayBuffer());
  const e = ext(file.name);
  if (startsWith(b, [0x25, 0x50, 0x44, 0x46])) return 'pdf'; // %PDF
  if (startsWith(b, [0xff, 0xd8, 0xff]) || startsWith(b, [0x89, 0x50, 0x4e, 0x47]) || ascii(b, 0, 4) === 'GIF8' || ascii(b, 0, 2) === 'BM') return 'image';
  if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 12) === 'WEBP') return 'image';
  if (ascii(b, 4, 8) === 'ftyp' && /^(avif|avis|heic|heix|hevc|heif|mif1|msf1)/.test(ascii(b, 8, 12))) return 'image'; // AVIF y HEIC (iPhone)
  if (startsWith(b, [0x50, 0x4b, 0x03, 0x04]) || startsWith(b, [0xd0, 0xcf, 0x11, 0xe0])) { // ZIP (docx, xlsx…) u OLE (doc, xls…)
    if (DOC.includes(e)) return 'doc';
    if (SHEET.includes(e)) return 'sheet';
    if (SLIDES.includes(e)) return 'slides';
    return e === 'zip' ? 'zip' : 'other';
  }
  if (DOC.includes(e) && e === 'rtf') return 'doc';
  if (e === 'svg' || file.type.startsWith('image/')) return 'image';
  if (TEXT.includes(e) || file.type.startsWith('text/') || file.type === 'application/json') return 'text';
  return 'other';
}

/** Tipos que ve la gente en la interfaz */
export const kindLabel: Record<Kind, { es: string; en: string }> = {
  image: { es: 'imagen', en: 'image' }, pdf: { es: 'PDF', en: 'PDF' }, doc: { es: 'documento de Word', en: 'Word document' },
  sheet: { es: 'hoja de cálculo', en: 'spreadsheet' }, slides: { es: 'presentación', en: 'presentation' }, text: { es: 'texto', en: 'text' },
  zip: { es: 'ZIP', en: 'ZIP' }, other: { es: 'archivo', en: 'file' },
};
