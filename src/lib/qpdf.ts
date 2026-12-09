// QPDF compilado a WebAssembly (@neslinesli93/qpdf-wasm, 1,3 MB, ISC; QPDF es Apache 2.0): cifra y descifra PDF
// con AES-256 de verdad, algo que pdf-lib no puede hacer. El .wasm se sirve desde public/qpdf/ (mismo origen).
// Se crea un módulo nuevo por operación: QPDF termina el proceso al acabar `callMain`, así que no se reutiliza.
const WASM = '/qpdf/qpdf.wasm';

export class QpdfError extends Error { constructor(public kind: 'password' | 'other', message: string) { super(message); } }

async function run(args: (inPath: string, outPath: string) => string[], data: Uint8Array): Promise<Uint8Array> {
  const mod = (await import('@neslinesli93/qpdf-wasm')).default as any;
  const log: string[] = [];
  // Este build de QPDF escribe sus mensajes con console.* (capturado al crear el módulo) en vez de usar printErr:
  // se interceptan antes de crearlo y se restauran al terminar.
  const keep = { log: console.log, warn: console.warn, error: console.error };
  console.log = console.warn = console.error = (...a: unknown[]) => { log.push(a.join(' ')); };
  let code = 0, qpdf: any;
  try {
    qpdf = await mod({ locateFile: () => WASM, noInitialRun: true });
    qpdf.FS.writeFile('/in.pdf', data);
    try { code = qpdf.callMain(args('/in.pdf', '/out.pdf')); } catch (e: any) { code = typeof e?.status === 'number' ? e.status : 2; }
  } finally { Object.assign(console, keep); }
  // qpdf devuelve 0 (ok) o 3 (ok con avisos); 2 es error
  if (code === 0 || code === 3) { try { return qpdf.FS.readFile('/out.pdf'); } catch { /* sin salida: cae al error */ } }
  const msg = log.join(' ');
  throw new QpdfError(/password/i.test(msg) ? 'password' : 'other', msg.slice(0, 200));
}

/** Pone contraseña de apertura (y de propietario, que bloquea editar/copiar/imprimir según `restrict`) con AES-256 */
export const qpdfEncrypt = (data: Uint8Array, user: string, restrict: boolean) =>
  run((i, o) => [i, '--encrypt', user, restrict ? `${user}-owner-${crypto.randomUUID()}` : user, '256', ...(restrict ? ['--print=low', '--modify=none', '--extract=n'] : []), '--', o], data);

/** Quita el cifrado. Con contraseña de apertura si la tiene; si el PDF solo tiene restricciones (sin clave para abrirlo), basta la cadena vacía */
export const qpdfDecrypt = (data: Uint8Array, password: string) =>
  run((i, o) => [`--password=${password}`, '--decrypt', i, o], data);
