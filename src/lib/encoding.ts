// Codificación sin DOM (funciona en navegador y en Node ≥ 18).

/** Base64 de texto UTF-8. btoa() solo acepta Latin-1, así que primero se pasa a bytes con TextEncoder. */
export function toBase64(text: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  const b64 = btoa(bin);
  return urlSafe ? b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '') : b64;
}

/** Acepta Base64 normal o URL-safe, con o sin relleno "=" y con espacios/saltos de línea. */
export function fromBase64(b64: string): string {
  let s = b64.replace(/\s/g, '').replace(/-/g, '+').replace(/_/g, '/');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(s)) throw new Error('Hay caracteres que no son Base64.');
  s += '='.repeat((4 - (s.length % 4)) % 4);
  const bin = atob(s);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  // fatal: true → si los bytes no son UTF-8 válido, avisa en vez de mostrar basura
  return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

/** Ubica "line X column Y" o "position N" en el mensaje de JSON.parse (Chrome y Firefox los escriben distinto). */
export function jsonErrorLocation(message: string, source: string): { line: number; column: number } | null {
  const lc = message.match(/line (\d+) column (\d+)/);
  if (lc) return { line: Number(lc[1]), column: Number(lc[2]) };
  const pos = message.match(/position (\d+)/);
  if (!pos) return null;
  const before = source.slice(0, Number(pos[1])).split('\n');
  return { line: before.length, column: before.at(-1)!.length + 1 };
}

export function toHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
