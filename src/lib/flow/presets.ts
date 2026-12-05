// Flujos de ejemplo listos para usar: se muestran siempre (no se guardan) y se pueden copiar para editarlos.
import type { Text } from './ops';
import { newStep, type Step } from './engine';

export interface Preset { id: string; name: Text; description: Text; steps: () => Step[] }
const s = (op: string, params: Record<string, string | number> = {}): Step => ({ ...newStep(op), params: { ...newStep(op).params, ...params } });

export const presets: Preset[] = [
  {
    id: 'iphone-light',
    name: { es: 'Fotos del iPhone, livianas y sin GPS', en: 'iPhone photos, light and GPS-free' },
    description: { es: 'Convierte las fotos (también HEIC) a JPG de 1600 px, las pasa por un re-codificado que borra la ubicación y las empaqueta en un ZIP.', en: 'Converts photos (HEIC too) to 1600 px JPG, re-encoding them so the location is removed, and packs them into a ZIP.' },
    steps: () => [s('image.convert', { format: 'jpeg', quality: 80, maxWidth: 1600 }), s('file.zip')],
  },
  {
    id: 'scan-pdf',
    name: { es: 'Fotos de un documento a un PDF', en: 'Document photos to one PDF' },
    description: { es: 'Junta fotos o escaneos en un solo PDF tamaño A4.', en: 'Puts photos or scans into a single A4 PDF.' },
    steps: () => [s('images.toPdf', { size: 'a4', margin: 18 })],
  },
  {
    id: 'pdf-pages-zip',
    name: { es: 'PDF a imágenes en un ZIP', en: 'PDF to images in a ZIP' },
    description: { es: 'Cada página del PDF como JPG a 150 ppp, todo en un ZIP.', en: 'Every page of the PDF as a 150 dpi JPG, all in a ZIP.' },
    steps: () => [s('pdf.toImages', { format: 'jpeg', dpi: 150 }), s('file.zip')],
  },
  {
    id: 'merge-first-pages',
    name: { es: 'Unir PDF y quedarse con las primeras páginas', en: 'Merge PDFs and keep the first pages' },
    description: { es: 'Une varios PDF y deja solo las páginas 1 a 5 del resultado.', en: 'Merges several PDFs and keeps only pages 1 to 5 of the result.' },
    steps: () => [s('pdf.merge'), s('pdf.extract', { pages: '1-5' })],
  },
];
