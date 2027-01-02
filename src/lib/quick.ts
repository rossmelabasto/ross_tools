// Lógica pura de las herramientas rápidas (líneas, lorem ipsum, colores, timestamps), sin DOM: se puede probar en Node.

/* ---------- Líneas de texto ---------- */
export type LineOp = 'az' | 'za' | 'natural' | 'length' | 'reverse' | 'shuffle' | 'dedupe' | 'dedupeCase' | 'noEmpty' | 'trim' | 'number';
const collator = new Intl.Collator(undefined, { sensitivity: 'base', numeric: true });
export function applyLines(text: string, op: LineOp): string {
  const lines = text.split(/\r?\n/);
  if (lines.length && lines[lines.length - 1] === '') lines.pop(); // el salto de línea final no es una línea
  let out: string[];
  switch (op) {
    case 'az': out = [...lines].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' })); break;
    case 'za': out = [...lines].sort((a, b) => b.localeCompare(a, undefined, { sensitivity: 'base' })); break;
    case 'natural': out = [...lines].sort((a, b) => collator.compare(a, b)); break; // "archivo2" antes que "archivo10"
    case 'length': out = [...lines].sort((a, b) => a.length - b.length || a.localeCompare(b)); break;
    case 'reverse': out = [...lines].reverse(); break;
    case 'shuffle': out = [...lines]; for (let i = out.length - 1; i > 0; i--) { const j = randomInt(i + 1); [out[i], out[j]] = [out[j], out[i]]; } break;
    case 'dedupe': out = lines.filter((l, i) => lines.indexOf(l) === i); break;
    case 'dedupeCase': { const seen = new Set<string>(); out = lines.filter((l) => { const k = l.trim().toLowerCase(); if (seen.has(k)) return false; seen.add(k); return true; }); break; }
    case 'noEmpty': out = lines.filter((l) => l.trim() !== ''); break;
    case 'trim': out = lines.map((l) => l.trim()); break;
    case 'number': out = lines.map((l, i) => `${i + 1}. ${l}`); break;
  }
  return out.join('\n');
}
/** Entero aleatorio uniforme en [0, n) con crypto, sin sesgo de módulo */
export function randomInt(n: number): number {
  const max = Math.floor(0x100000000 / n) * n, buf = new Uint32Array(1);
  do crypto.getRandomValues(buf); while (buf[0] >= max);
  return buf[0] % n;
}

/* ---------- Lorem ipsum ---------- */
const WORDS = ('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua ut enim ad minim veniam quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt in culpa qui officia deserunt mollit anim id est laborum').split(' ');
const pick = () => WORDS[randomInt(WORDS.length)];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const CLASSIC = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.';
function sentence(): string {
  const n = 6 + randomInt(10), w = Array.from({ length: n }, pick);
  if (n > 9) w[3 + randomInt(n - 6)] += ','; // una coma a media frase, para que suene a texto
  return cap(w.join(' ')) + '.';
}
export type LoremUnit = 'paragraphs' | 'sentences' | 'words';
export function lorem(count: number, unit: LoremUnit, classicStart: boolean): string {
  count = Math.max(1, Math.min(Math.floor(count) || 1, 1000));
  if (unit === 'words') {
    const w = Array.from({ length: count }, pick);
    if (classicStart) w.splice(0, 8, ...CLASSIC.toLowerCase().replace(/[,.]/g, '').split(' '));
    return w.slice(0, count).join(' ');
  }
  const paragraph = () => Array.from({ length: 3 + randomInt(4) }, sentence);
  const blocks = unit === 'sentences' ? [Array.from({ length: count }, sentence)] : Array.from({ length: count }, paragraph);
  if (classicStart) blocks[0][0] = CLASSIC; // la primera frase es la clásica
  return blocks.map((b) => b.join(' ')).join('\n\n');
}

/* ---------- Colores ---------- */
export interface RGB { r: number; g: number; b: number }
export function parseColor(input: string): RGB | null {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3})$/); if (m) { const h = m[1]; return { r: parseInt(h[0] + h[0], 16), g: parseInt(h[1] + h[1], 16), b: parseInt(h[2] + h[2], 16) }; }
  m = s.match(/^#?([0-9a-f]{6})$/); if (m) return { r: parseInt(m[1].slice(0, 2), 16), g: parseInt(m[1].slice(2, 4), 16), b: parseInt(m[1].slice(4), 16) };
  m = s.match(/^rgba?\(\s*(\d{1,3})[\s,]+(\d{1,3})[\s,]+(\d{1,3})(?:[\s,/]+[\d.]+%?)?\s*\)$/); if (m) { const [r, g, b] = [+m[1], +m[2], +m[3]]; return r < 256 && g < 256 && b < 256 ? { r, g, b } : null; }
  m = s.match(/^hsla?\(\s*(-?[\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+[\d.]+%?)?\s*\)$/); if (m) return hslToRgb(+m[1], +m[2], +m[3]);
  return null;
}
export const toHex = ({ r, g, b }: RGB) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
export function rgbToHsl({ r, g, b }: RGB) {
  const [R, G, B] = [r / 255, g / 255, b / 255], max = Math.max(R, G, B), min = Math.min(R, G, B), d = max - min, l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d !== 0) h = max === R ? ((G - B) / d) % 6 : max === G ? (B - R) / d + 2 : (R - G) / d + 4;
  return { h: Math.round(((h * 60) + 360) % 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}
export function hslToRgb(h: number, s: number, l: number): RGB | null {
  if (s < 0 || s > 100 || l < 0 || l > 100) return null;
  h = ((h % 360) + 360) % 360; s /= 100; l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}
/** Luminancia relativa y razón de contraste según WCAG 2.x */
const lin = (v: number) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const luminance = ({ r, g, b }: RGB) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
export function contrast(a: RGB, b: RGB): number { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); }

/* ---------- Timestamps ---------- */
/** Interpreta segundos, milisegundos, microsegundos o una fecha; devuelve milisegundos o null */
export function parseTime(input: string): number | null {
  const s = input.trim();
  if (!s) return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) {
    const n = Number(s), a = Math.abs(n);
    if (a < 1e11) return Math.round(n * 1000);          // segundos (hasta el año 5138)
    if (a < 1e14) return Math.round(n);                 // milisegundos
    if (a < 1e17) return Math.round(n / 1000);          // microsegundos
    return null;
  }
  const t = Date.parse(s.replace(' ', 'T').replace(/([+-]\d\d)(\d\d)$/, '$1:$2'));
  return Number.isNaN(t) ? null : t;
}
export function formatIn(ms: number, zone: string, locale: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: 'full', timeStyle: 'long', timeZone: zone }).format(new Date(ms));
}
export function relative(ms: number, now: number, locale: string): string {
  const diff = (ms - now) / 1000, rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]];
  for (const [u, sec] of units) if (Math.abs(diff) >= sec || u === 'second') return rtf.format(Math.round(diff / sec), u);
  return '';
}
