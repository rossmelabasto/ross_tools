// Genera los iconos de la PWA a partir de public/favicon.svg con Chromium (mismo método que build-og.mjs).
// "any": el icono tal cual. "maskable": el logo al 62 % sobre fondo sólido, para que el recorte de Android no lo corte.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const svg = fs.readFileSync('public/favicon.svg', 'utf8');
const inner = svg.replace(/^<svg[^>]*>/, '').replace(/<rect[^>]*\/>/, '').replace(/<\/svg>\s*$/, ''); // solo el logo, sin el fondo redondeado
const browser = await puppeteer.launch({ executablePath: '/usr/bin/chromium', args: ['--no-sandbox'] });
const shot = async (size, html, file) => { const p = await browser.newPage(); await p.setViewport({ width: size, height: size }); await p.setContent(`<body style="margin:0;background:#0a0a0a">${html}</body>`); await p.screenshot({ path: file }); await p.close(); };
const full = (s) => `<img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" width="${s}" height="${s}" style="display:block">`;
const maskable = (s) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080" width="${s}" height="${s}" style="display:block"><rect width="1080" height="1080" fill="#0a0a0a"/><g transform="translate(205 205) scale(0.62)">${inner}</g></svg>`;
for (const s of [192, 512]) { await shot(s, full(s), `public/icon-${s}.png`); await shot(s, maskable(s), `public/icon-maskable-${s}.png`); }
await browser.close(); console.log('✓ iconos PWA');
