/**
 * POST /api/suggest — sugerencias de herramientas nuevas (Cloudflare Pages Function).
 *
 * Esta es la única parte del sitio que corre en un servidor (en Cloudflare, no en lilarch);
 * todo lo demás sigue siendo HTML estático.
 *
 * Bindings y secretos (Pages → Settings → Variables and Secrets, tipo "Secret"):
 *   DB                    base D1 "ross-tools" (definida en wrangler.jsonc)
 *   TURNSTILE_SECRET_KEY  clave secreta del widget Turnstile de tools.rossmel.com
 *   TELEGRAM_BOT_TOKEN    (opcional) token del bot que avisa de cada sugerencia
 *   TELEGRAM_CHAT_ID      (opcional) chat al que llega el aviso
 *
 * Defensas, en orden: método y origen → tamaño del cuerpo → campo trampa → validación
 * → Turnstile (verificado en el servidor) → límite por IP (hash, nunca la IP) → guardar
 * con consulta parametrizada (sin inyección SQL) → aviso con HTML escapado.
 */

interface Env {
  DB: D1Database;
  TURNSTILE_SECRET_KEY?: string;
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

const MAX_PER_HOUR = 5; // envíos por IP por hora
const ALLOWED_ORIGINS = ['https://tools.rossmel.com', 'https://ross-tools.pages.dev', 'http://localhost:8788'];
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function notify(env: Env, s: { text: string; email: string | null; lang: string; id: number }) {
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;
  const text = [
    `<b>💡 Sugerencia #${s.id} en tools.rossmel.com</b> (${s.lang})`,
    '',
    escapeHtml(s.text),
    ...(s.email ? ['', `<b>Correo:</b> ${escapeHtml(s.email)}`] : []),
  ].join('\n');
  await fetch(`https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text, parse_mode: 'HTML', link_preview_options: { is_disabled: true } }),
  }).catch(() => null); // si Telegram falla, la sugerencia igual quedó guardada
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env, waitUntil }) => {
  if (!env.DB || !env.TURNSTILE_SECRET_KEY) return json({ ok: false, error: 'not_configured' }, 503);

  // Solo desde el propio sitio (frena formularios copiados en otras webs)
  const origin = request.headers.get('Origin');
  if (!origin || !ALLOWED_ORIGINS.includes(origin)) return json({ ok: false, error: 'origin' }, 403);
  if (Number(request.headers.get('content-length') ?? 0) > 8_000) return json({ ok: false, error: 'too_large' }, 413);

  let data: FormData;
  try { data = await request.formData(); } catch { return json({ ok: false, error: 'bad_request' }, 400); }

  // Campo trampa: invisible para personas; si viene lleno es un bot. Se finge éxito para no darle pistas.
  if (String(data.get('website') ?? '').trim()) return json({ ok: true });

  const text = String(data.get('text') ?? '').replace(/\s+/g, ' ').trim();
  const emailRaw = String(data.get('email') ?? '').trim();
  const lang = data.get('lang') === 'en' ? 'en' : 'es';
  if (text.length < 3 || text.length > 500) return json({ ok: false, error: 'invalid_text' }, 400);
  if (emailRaw && (emailRaw.length > 200 || !EMAIL_RE.test(emailRaw))) return json({ ok: false, error: 'invalid_email' }, 400);

  // Turnstile: el token del navegador se verifica con la clave secreta, en el servidor
  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const verify = (await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: String(data.get('cf-turnstile-response') ?? ''), remoteip: ip }),
  }).then((r) => r.json()).catch(() => ({ success: false }))) as { success: boolean };
  if (!verify.success) return json({ ok: false, error: 'captcha' }, 400);

  // Límite por IP: se guarda un hash de IP + día + secreto. No se puede revertir a la IP,
  // y como la "sal" cambia cada día, tampoco se puede seguir a alguien entre días.
  const now = new Date().toISOString();
  const hour = now.slice(0, 13);
  const key = await sha256(`${ip}|${now.slice(0, 10)}|${env.TURNSTILE_SECRET_KEY}`);
  const row = await env.DB.prepare(
    `INSERT INTO rate_limit (key, hour, count) VALUES (?1, ?2, 1)
     ON CONFLICT (key, hour) DO UPDATE SET count = count + 1 RETURNING count`,
  ).bind(key, hour).first<{ count: number }>();
  if ((row?.count ?? 0) > MAX_PER_HOUR) return json({ ok: false, error: 'rate_limited' }, 429);

  // Consulta parametrizada (?1, ?2…): el texto nunca se mezcla con el SQL
  const saved = await env.DB.prepare('INSERT INTO suggestions (lang, text, email) VALUES (?1, ?2, ?3) RETURNING id')
    .bind(lang, text, emailRaw || null).first<{ id: number }>();

  // Tareas después de responder: limpiar contadores viejos y avisar por Telegram
  waitUntil(Promise.all([
    env.DB.prepare('DELETE FROM rate_limit WHERE hour < ?1').bind(now.slice(0, 10)).run(),
    notify(env, { text, email: emailRaw || null, lang, id: saved!.id }),
  ]));

  return json({ ok: true });
};

// Cualquier otro método (GET, PUT…) en esta ruta
export const onRequest: PagesFunction<Env> = async () => json({ ok: false, error: 'method' }, 405);
