/**
 * Imágenes que se ven al compartir un enlace (1200×630), con la marca de ross_brand:
 *   public/og/general-es.jpg, general-en.jpg y una por herramienta e idioma: public/og/<id>-<lang>.jpg
 * Los textos salen de dist/og-data.json (src/pages/og-data.json.ts), así que corre después del build.
 * Uso: npm run build && npm run og      (Chromium del sistema; CHROMIUM_PATH para otro)
 * Las imágenes se commitean: Cloudflare no tiene Chromium para generarlas en su build.
 */
import { readFileSync, existsSync } from 'node:fs';
import { execSync } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import * as icons from 'lucide-static';

const BRAND = process.env.ROSS_BRAND || `${process.env.HOME}/.local/share/ross/brand`;
const font = (f) => `data:font/woff2;base64,${readFileSync(`${BRAND}/fuentes/${f}`).toString('base64')}`;
const chromium = process.env.CHROMIUM_PATH || ['chromium', 'chromium-browser', 'google-chrome-stable']
  .map((b) => { try { return execSync(`command -v ${b}`).toString().trim(); } catch { return ''; } }).find(Boolean);
if (!chromium) throw new Error('No encontré Chromium. Define CHROMIUM_PATH.');
if (!existsSync('dist/og-data.json')) throw new Error('Falta dist/og-data.json: corre `npm run build` primero.');
const data = JSON.parse(readFileSync('dist/og-data.json', 'utf8'));
const logo = readFileSync('public/favicon.svg', 'utf8');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const icon = (name, size) => icons[name].replace(/width="24"/, `width="${size}"`).replace(/height="24"/, `height="${size}"`).replace(/stroke-width="2"/, 'stroke-width="1.75"');

const css = `
@font-face { font-family: CP; src: url(${font('chakra-petch-latin-700-normal.woff2')}); font-weight: 700; }
@font-face { font-family: CP; src: url(${font('chakra-petch-latin-600-normal.woff2')}); font-weight: 600; }
@font-face { font-family: IN; src: url(${font('inter-latin-wght-normal.woff2')}); font-weight: 100 900; }
@font-face { font-family: JB; src: url(${font('jetbrains-mono-latin-wght-normal.woff2')}); font-weight: 100 800; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #0a0a0a; color: #ebebeb; font-family: IN; position: relative; overflow: hidden; }
.glow { position: absolute; inset: 0; background: radial-gradient(55% 75% at 92% 0%, rgba(175,255,0,.30), transparent 60%), radial-gradient(45% 55% at 0% 100%, rgba(128,2,254,.22), transparent 70%); }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.035) 1px, transparent 1px); background-size: 48px 48px; }
.wrap { position: absolute; inset: 64px; display: flex; flex-direction: column; }
.top { display: flex; align-items: center; gap: 14px; font-family: JB; font-size: 24px; color: #929292; letter-spacing: .02em; }
.top svg { width: 40px; height: 40px; }
.top b { color: #ebebeb; font-weight: 600; } .top i { font-style: normal; color: #afff00; }
.mid { flex: 1; display: flex; align-items: center; gap: 44px; }
.ic { flex-shrink: 0; width: 176px; height: 176px; border-radius: 36px; background: #afff00; color: #0a0a0a; display: grid; place-items: center; box-shadow: 0 0 80px rgba(175,255,0,.25); }
h1 { font-family: CP; font-weight: 700; font-size: 84px; line-height: .98; letter-spacing: -.02em; }
.desc { margin-top: 22px; font-size: 30px; line-height: 1.3; color: #b5b5b5; max-width: 820px; }
.bottom { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255,255,255,.12); padding-top: 22px; font-family: JB; font-size: 24px; color: #929292; }
.pill { color: #0a0a0a; background: #afff00; border-radius: 999px; padding: 6px 18px; font-family: CP; font-weight: 600; font-size: 24px; }
.general h1 { font-size: 132px; } .general h1 span { color: #afff00; }`;

const page = (o) => `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head>
<body class="${o.general ? 'general' : ''}"><div class="glow"></div><div class="grid"></div><div class="wrap">
  <div class="top">${logo}<b>tools<i>.</i>rossmel</b>${o.category ? `<span>· ${esc(o.category)}</span>` : ''}</div>
  <div class="mid">${o.icon ? `<div class="ic">${icon(o.icon, 108)}</div>` : ''}
    <div><h1>${o.general ? `${esc(o.title)}<span>.</span>` : esc(o.title)}</h1><p class="desc">${esc(o.desc)}</p></div></div>
  <div class="bottom"><span>tools.rossmel.com/${esc(o.slug)}</span><span class="pill">${o.lang === 'en' ? 'Free · no sign-up' : 'Gratis · sin registro'}</span></div>
</div></body></html>`;

const browser = await puppeteer.launch({ executablePath: chromium, args: ['--no-sandbox'] });
const tab = await browser.newPage();
await tab.setViewport({ width: 1200, height: 630 });
const shots = [
  ...['es', 'en'].map((lang) => ({ file: `general-${lang}`, general: true, lang, title: data.general[lang].title, desc: data.general[lang].lead, slug: lang === 'en' ? 'en' : '' })),
  ...data.tools.flatMap((t) => ['es', 'en'].map((lang) => ({ file: `${t.id}-${lang}`, lang, icon: t.icon, title: t[lang].name, desc: t[lang].description, slug: t[lang].slug, category: t[lang].category }))),
];
for (const s of shots) {
  await tab.setContent(page(s), { waitUntil: 'load' });
  await tab.evaluate(() => document.fonts.ready);
  await tab.screenshot({ path: `public/og/${s.file}.jpg`, type: 'jpeg', quality: 88 });
}
console.log(`✓ ${shots.length} imágenes en public/og/`);
await browser.close();
