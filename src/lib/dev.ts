// Lógica pura de las herramientas de desarrollo (UUID, contraseñas, JWT, CSV↔JSON), sin DOM: fácil de probar.
// Toda la aleatoriedad sale de crypto.getRandomValues (aleatoriedad criptográfica), nunca de Math.random.

const rnd = (n: number) => crypto.getRandomValues(new Uint8Array(n));
const hex = (b: Uint8Array) => [...b].map((x) => x.toString(16).padStart(2, '0')).join('');

export const uuidV4 = () => crypto.randomUUID();

/** UUID v7 (RFC 9562): 48 bits de milisegundos Unix + aleatorio, así los IDs se ordenan por fecha de creación */
export function uuidV7(now = Date.now()): string {
  const b = rnd(16);
  const ts = BigInt(now);
  for (let i = 0; i < 6; i++) b[i] = Number((ts >> BigInt(8 * (5 - i))) & 0xffn);
  b[6] = (b[6] & 0x0f) | 0x70; // versión 7
  b[8] = (b[8] & 0x3f) | 0x80; // variante RFC
  const h = hex(b);
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
}

export interface PasswordOpts { length: number; lower: boolean; upper: boolean; digits: boolean; symbols: boolean; noAmbiguous: boolean }
const SETS = { lower: 'abcdefghijklmnopqrstuvwxyz', upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', digits: '0123456789', symbols: '!@#$%^&*()-_=+[]{};:,.?/' };
const AMBIGUOUS = /[0OIl1|`'"]/g;

/** Entero uniforme en [0, max) sin sesgo de módulo (se descartan los valores que lo causarían) */
function randInt(max: number): number {
  const limit = 0x100000000 - (0x100000000 % max);
  for (;;) { const v = new Uint32Array(crypto.getRandomValues(new Uint32Array(1)))[0]; if (v < limit) return v % max; }
}

export function genPassword(o: PasswordOpts): { password: string; bits: number } | null {
  const groups = (['lower', 'upper', 'digits', 'symbols'] as const).filter((k) => o[k]).map((k) => (o.noAmbiguous ? SETS[k].replace(AMBIGUOUS, '') : SETS[k]));
  if (!groups.length) return null;
  const pool = groups.join('');
  const len = Math.max(groups.length, Math.min(128, Math.floor(o.length)));
  // Garantiza al menos un carácter de cada grupo elegido y rellena con el resto; luego mezcla (Fisher-Yates)
  const chars = groups.map((g) => g[randInt(g.length)]);
  while (chars.length < len) chars.push(pool[randInt(pool.length)]);
  for (let i = chars.length - 1; i > 0; i--) { const j = randInt(i + 1); [chars[i], chars[j]] = [chars[j], chars[i]]; }
  return { password: chars.join(''), bits: Math.round(len * Math.log2(pool.length)) };
}

export const strength = (bits: number) => (bits < 40 ? 'weak' : bits < 60 ? 'fair' : bits < 100 ? 'strong' : 'very-strong') as 'weak' | 'fair' | 'strong' | 'very-strong';

const b64urlToText = (s: string) => {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '='));
  return new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)));
};
export interface Jwt { header: Record<string, unknown>; payload: Record<string, unknown>; signature: string }
/** Decodifica un JWT SIN verificar la firma: sirve para leerlo, no para confiar en él */
export function jwtDecode(token: string): Jwt {
  const parts = token.trim().replace(/^Bearer\s+/i, '').split('.');
  if (parts.length !== 3) throw new Error('parts');
  try { return { header: JSON.parse(b64urlToText(parts[0])), payload: JSON.parse(b64urlToText(parts[1])), signature: parts[2] }; }
  catch { throw new Error('decode'); }
}

/** CSV según RFC 4180: comillas dobles, comillas escapadas como "", saltos de línea dentro de campos entre comillas */
export function csvParse(text: string, delimiter = ','): string[][] {
  const rows: string[][] = []; let row: string[] = [], field = '', quoted = false;
  const t = text.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (quoted) { if (c === '"') { if (t[i + 1] === '"') { field += '"'; i++; } else quoted = false; } else field += c; }
    else if (c === '"') quoted = true;
    else if (c === delimiter) { row.push(field); field = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && t[i + 1] === '\n') i++; row.push(field); rows.push(row); row = []; field = ''; }
    else field += c;
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row); }
  return rows.filter((r) => r.length > 1 || r[0] !== '');
}
export function csvStringify(rows: unknown[][], delimiter = ','): string {
  const q = (v: unknown) => { const s = v == null ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v); return s.includes(delimiter) || /["\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return rows.map((r) => r.map(q).join(delimiter)).join('\n');
}
export function csvToJson(text: string, delimiter = ',', header = true): unknown[] {
  const rows = csvParse(text, delimiter);
  if (!header) return rows;
  const [head, ...body] = rows;
  return body.map((r) => Object.fromEntries((head ?? []).map((h, i) => [h, r[i] ?? ''])));
}
export function jsonToCsv(data: unknown, delimiter = ','): string {
  const arr = Array.isArray(data) ? data : [data];
  if (arr.every((x) => Array.isArray(x))) return csvStringify(arr as unknown[][], delimiter);
  const objs: Record<string, unknown>[] = arr.map((x) => (x && typeof x === 'object' ? (x as Record<string, unknown>) : { value: x }));
  const keys = [...new Set(objs.flatMap((o) => Object.keys(o)))];
  return csvStringify([keys, ...objs.map((o) => keys.map((k) => o[k]))], delimiter);
}
