// Lógica pura de "Partir PDF por capítulos": sin DOM ni librerías de PDF, para poder probarla en Node.
// Modelo: un capítulo empieza en una página de inicio ("corte"). Con los cortes ordenados y el total
// de páginas se obtienen los rangos. Las páginas se cuentan desde 1.

export interface Range { start: number; end: number }

/** Cortes válidos: enteros dentro del PDF, sin repetir, ordenados. La página 1 siempre es un corte. */
export function normalizeStarts(starts: Iterable<number>, total: number): number[] {
  const set = new Set<number>([1]);
  for (const s of starts) if (Number.isInteger(s) && s >= 1 && s <= total) set.add(s);
  return [...set].sort((a, b) => a - b);
}

/** Cada corte abre un rango que llega hasta la página anterior al siguiente corte */
export function rangesFromStarts(starts: Iterable<number>, total: number): Range[] {
  const s = normalizeStarts(starts, total);
  return s.map((start, i) => ({ start, end: (s[i + 1] ?? total + 1) - 1 }));
}

/** Cortes cada N páginas: 1, N+1, 2N+1… */
export function startsEvery(n: number, total: number): number[] {
  if (!Number.isInteger(n) || n < 1) return [1];
  const out: number[] = [];
  for (let p = 1; p <= total; p += n) out.push(p);
  return out;
}

export type ParseResult = { ok: true; starts: number[] } | { ok: false; error: 'empty' | 'syntax' | 'range' | 'order'; token?: string };

/**
 * Lee rangos escritos a mano: "1-18, 19-68, 69-122" (separados por coma, punto y coma o salto de línea;
 * un número suelto cuenta como el inicio de un capítulo). Cada rango aporta su inicio y, si hay más PDF
 * después, también la página siguiente a su final como inicio del resto.
 */
export function parseRanges(text: string, total: number): ParseResult {
  const tokens = text.split(/[,;\n]+/).map((t) => t.trim()).filter(Boolean);
  if (!tokens.length) return { ok: false, error: 'empty' };
  const starts: number[] = [];
  let lastEnd = 0;
  for (const token of tokens) {
    const m = /^(\d+)\s*(?:[-–—]|a|to)?\s*(\d+)?$/i.exec(token);
    if (!m) return { ok: false, error: 'syntax', token };
    const a = Number(m[1]);
    const b = m[2] === undefined ? undefined : Number(m[2]);
    if (a < 1 || a > total || (b !== undefined && (b < a || b > total))) return { ok: false, error: 'range', token };
    if (a <= lastEnd) return { ok: false, error: 'order', token };
    starts.push(a);
    if (b !== undefined) { lastEnd = b; if (b + 1 <= total) starts.push(b + 1); } else lastEnd = a;
  }
  return { ok: true, starts: normalizeStarts(starts, total) };
}

/** "pág. 19–68" o "pág. 5" */
export function rangeLabel(r: Range, word: string) {
  return r.start === r.end ? `${word} ${r.start}` : `${word} ${r.start}–${r.end}`;
}

/** Nombre seguro para un archivo: sin caracteres prohibidos en Windows/macOS/Linux ni puntos finales */
export function safeFileName(name: string, fallback: string, max = 80) {
  const clean = name
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001f\u007f\\/:*?"<>|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max)
    .replace(/[. ]+$/, '');
  return clean || fallback;
}

const pad = (n: number, width: number) => String(n).padStart(width, '0');

/** "01 - Nombre.pdf": el número mantiene el orden al listar los archivos */
export function chapterFileName(index: number, count: number, name: string, fallback: string) {
  return `${pad(index + 1, Math.max(2, String(count).length))} - ${safeFileName(name, fallback)}.pdf`;
}

// --- Detección por texto -------------------------------------------------------------------------------
// Busca líneas como "Capítulo 3", "CHAPTER IV: Memory", "Tema 2. Algo" en las primeras líneas de cada página.
const HEADING = /^(cap[ií]tulo|chapter|tema|unidad|unit|parte|part|secci[oó]n|section)\s+(\d{1,3}|[ivxlc]{1,6})\b[\s.:–—-]*(.*)$/i;

/** Puntos guía de un índice: "Capítulo 2 . . . . . 51" o "Capítulo 2 ........ 51" */
const LEADERS = /(?:\.\s?){4,}|…{2,}/;

export interface TextPage { page: number; lines: string[] }
export interface Detected { page: number; title: string }

/**
 * `pages`: líneas de texto de cada página, en orden. Reglas para no confundirse:
 *  - solo cuenta si el encabezado está entre las primeras 4 líneas de la página;
 *  - una página con 3 o más encabezados, o con 2 o más líneas con puntos guía, es un índice: se ignora;
 *  - una línea con puntos guía ("Capítulo 2 . . . . 51") es una entrada de índice, no un título;
 *  - cada número de capítulo cuenta una sola vez (la primera página donde aparece),
 *    porque muchos libros repiten "Capítulo 1 …" en el encabezado de todas sus páginas.
 */
export function detectChapters(pages: TextPage[]): Detected[] {
  const seen = new Set<string>();
  const found: Detected[] = [];
  for (const { page, lines } of pages) {
    const all = lines.map((l) => l.trim()).filter(Boolean);
    const matches = all.map((l) => HEADING.exec(l)).filter((m): m is RegExpExecArray => !!m);
    if (matches.length >= 3 || all.filter((l) => LEADERS.test(l)).length >= 2) continue; // índice o tabla de contenido
    const head = all.slice(0, 4).map((l) => HEADING.exec(l)).find((m) => m && !LEADERS.test(m[0]));
    if (!head) continue;
    const key = `${head[1].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')} ${head[2].toLowerCase()}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const rest = head[3].replace(/\s+\d{1,4}$/, '').trim(); // quita el número de página del encabezado
    const label = `${head[1][0].toUpperCase()}${head[1].slice(1).toLowerCase()} ${head[2].toUpperCase()}`;
    found.push({ page, title: rest ? `${label} - ${rest.slice(0, 60)}` : label });
  }
  return found;
}
