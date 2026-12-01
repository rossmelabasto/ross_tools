/**
 * /api/office — Office → PDF (Cloudflare Pages Function).
 *
 * A diferencia del resto del sitio, aquí el archivo SÍ sale del navegador: viaja a esta función y
 * de ahí, por el túnel de Cloudflare, a un LibreOffice (Gotenberg) en el servidor de Rossmel.
 * No se guarda nada: el PDF vuelve en la misma respuesta y Gotenberg borra sus temporales.
 *
 *   GET  → { online: boolean }  (para avisar en la página si el servidor está apagado)
 *   POST → el PDF, o JSON { ok: false, error }
 *
 * Secretos (Pages → Settings → Variables and Secrets, tipo Secret). No van en el repo para no
 * publicar la infraestructura:
 *   OFFICE_API_URL        URL base del proxy en el servidor (https://…)
 *   OFFICE_API_KEY        clave compartida con ese proxy (cabecera X-Office-Key)
 *   TURNSTILE_SECRET_KEY  la misma del formulario de sugerencias
 *   DB                    D1 (para el límite de conversiones por hora)
 */

interface Env {
  DB: D1Database;
  TURNSTILE_SECRET_KEY?: string;
  OFFICE_API_URL?: string;
  OFFICE_API_KEY?: string;
}

const MAX_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_PER_HOUR = 10;
const TIMEOUT_MS = 100_000; // Gotenberg corta a los 90 s; esto es el margen
const ALLOWED = ['doc', 'docx', 'odt', 'rtf', 'xls', 'xlsx', 'ods', 'ppt', 'pptx', 'odp'];
const ALLOWED_ORIGINS = ['https://tools.rossmel.com', 'https://ross-tools.pages.dev', 'http://localhost:8788'];

/**
 * Firma de los primeros bytes según el formato: descarta basura o archivos renombrados antes de
 * mandarlos al servidor (LibreOffice puede quedarse trabado con datos sin sentido).
 *  - DOCX/XLSX/PPTX/ODT/ODS/ODP son ZIP: "PK\x03\x04"
 *  - DOC/XLS/PPT (Office 97-2003) son OLE: D0 CF 11 E0 A1 B1 1A E1
 *  - RTF empieza con "{\rtf"
 */
function looksValid(ext: string, head: Uint8Array) {
  const starts = (sig: number[]) => sig.every((b, i) => head[i] === b);
  if (['docx', 'xlsx', 'pptx', 'odt', 'ods', 'odp'].includes(ext)) return starts([0x50, 0x4b, 0x03, 0x04]);
  if (['doc', 'xls', 'ppt'].includes(ext)) return starts([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
  if (ext === 'rtf') return starts([0x7b, 0x5c, 0x72, 0x74, 0x66]);
  return false;
}

const json = (body: unknown, status = 200, extra: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...extra } });

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

/** Nombre seguro: sin rutas ni caracteres raros (también se usa en Content-Disposition) */
const safeName = (name: string) =>
  name.split(/[\\/]/).pop()!.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w.\- ]+/g, '_').slice(-120) || 'documento';

const configured = (env: Env) => Boolean(env.OFFICE_API_URL && env.OFFICE_API_KEY);

// Estado del servidor (se cachea 30 s en el borde para no golpear lilarch en cada visita)
export const onRequestGet: PagesFunction<Env> = async ({ env }) => {
  if (!configured(env)) return json({ online: false }, 200, { 'cache-control': 'public, max-age=30' });
  try {
    const r = await fetch(`${env.OFFICE_API_URL}/health`, { headers: { 'X-Office-Key': env.OFFICE_API_KEY! }, signal: AbortSignal.timeout(5000) });
    return json({ online: r.ok }, 200, { 'cache-control': 'public, max-age=30' });
  } catch {
    return json({ online: false }, 200, { 'cache-control': 'public, max-age=30' });
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!env.DB || !env.TURNSTILE_SECRET_KEY || !configured(env)) return json({ ok: false, error: 'not_configured' }, 503);

  const origin = request.headers.get('Origin');
  if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ ok: false, error: 'origin' }, 403);
  // Primer filtro barato: el tamaño declarado (el real se vuelve a revisar abajo)
  if (Number(request.headers.get('content-length') ?? 0) > MAX_BYTES + 64 * 1024) return json({ ok: false, error: 'too_large' }, 413);

  let data: FormData;
  try { data = await request.formData(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }
  const file = data.get('file');
  if (!(file instanceof File) || file.size === 0) return json({ ok: false, error: 'no_file' }, 400);
  if (file.size > MAX_BYTES) return json({ ok: false, error: 'too_large' }, 413);
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED.includes(ext)) return json({ ok: false, error: 'bad_type' }, 415);
  const bytes = await file.arrayBuffer();
  if (!looksValid(ext, new Uint8Array(bytes, 0, Math.min(8, bytes.byteLength)))) return json({ ok: false, error: 'bad_type' }, 415);

  // Turnstile (cada token sirve una sola vez)
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const verify = (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: String(data.get('cf-turnstile-response') ?? ''), remoteip: ip }),
  }).then((r) => r.json()).catch(() => ({ success: false }))) as { success: boolean };
  if (!verify.success) return json({ ok: false, error: 'captcha' }, 400);

  // Límite por hora con la misma tabla que las sugerencias (hash con prefijo distinto; nunca la IP)
  const now = new Date().toISOString();
  const key = await sha256(`office|${ip}|${now.slice(0, 10)}|${env.TURNSTILE_SECRET_KEY}`);
  const row = await env.DB.prepare(
    `INSERT INTO rate_limit (key, hour, count) VALUES (?1, ?2, 1)
     ON CONFLICT (key, hour) DO UPDATE SET count = count + 1 RETURNING count`,
  ).bind(key, now.slice(0, 13)).first<{ count: number }>();
  if ((row?.count ?? 0) > MAX_PER_HOUR) return json({ ok: false, error: 'rate_limited' }, 429);

  // Reenvío al servidor: solo el archivo, con nombre saneado
  const name = safeName(file.name);
  const form = new FormData();
  form.append('files', new File([bytes], name, { type: file.type || 'application/octet-stream' }));
  let upstream: Response;
  try {
    upstream = await fetch(`${env.OFFICE_API_URL}/forms/libreoffice/convert`, {
      method: 'POST', body: form, headers: { 'X-Office-Key': env.OFFICE_API_KEY! }, signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    const timeout = (e as Error)?.name === 'TimeoutError';
    return json({ ok: false, error: timeout ? 'timeout' : 'offline' }, timeout ? 504 : 503);
  }
  if (upstream.status === 404 || upstream.status === 403) return json({ ok: false, error: 'not_configured' }, 502);
  if (!upstream.ok || !upstream.headers.get('content-type')?.includes('pdf')) {
    // Gotenberg responde 400/503 cuando LibreOffice no puede abrir el archivo (dañado, protegido…)
    return json({ ok: false, error: 'convert_failed' }, 422);
  }
  const pdfName = name.replace(/\.[^.]+$/, '') + '.pdf';
  return new Response(upstream.body, {
    status: 200,
    headers: {
      'content-type': 'application/pdf',
      'content-disposition': `attachment; filename="${pdfName}"`,
      'cache-control': 'no-store',
    },
  });
};

export const onRequest: PagesFunction<Env> = async () => json({ ok: false, error: 'method' }, 405);
