// Genera todos los iconos desde UN solo glifo (la llave) con rsvg-convert + ImageMagick:
//   public/favicon.svg, favicon-32, apple-touch, icon-192/512 (any), icon-maskable-192/512 (PWA)
//   android/.../mipmap-*/ic_launcher{,_round,_foreground}.png (el icono del lanzador de la app)
// Zona segura: Android recorta el icono adaptativo a un círculo de 66 dp sobre 108 dp, así que el glifo
// (que vive en la caja 108×108) mide ~±30 al 100 %: cabe sin que lo corten.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
const BG = '#0a0a0a';
const PATHS = `<g fill="#AFFF00" fill-rule="evenodd"><path d="M47,14.4 V35 H61 V14.4 L61.3,14.4 L71.6,24.7 L71.6,39.3 L61.3,49.6 L46.7,49.6 L36.4,39.3 L36.4,24.7 L46.7,14.4 Z"/><path d="M47,49 H61 V78 H47 Z"/><path d="M64.6,90.4 L58.4,96.6 L49.6,96.6 L43.4,90.4 L43.4,81.6 L49.6,75.4 L58.4,75.4 L64.6,81.6 Z M58.1,87.7 L55.7,90.1 L52.3,90.1 L49.9,87.7 L49.9,84.3 L52.3,81.9 L55.7,81.9 L58.1,84.3 Z"/></g>`; // llave a 45°, lima #afff00, caja 108×108 centrada en (54,54)
// k = 1 es el tamaño que cabe en la zona segura (0.74 del dibujo original); la llave se gira 45° sobre su centro
const glyph = (k) => `<g transform="translate(54 54) scale(${k * 0.74}) rotate(45) translate(-54 -55)">${PATHS}</g>`;
const svg = (body, bg = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 108 108">${bg}${body}</svg>`;
const tile = (r) => `<rect width="108" height="108" rx="${r}" fill="${BG}"/>`;
const png = (s, markup, file) => { fs.mkdirSync(file.replace(/\/[^/]+$/, ''), { recursive: true }); execFileSync('rsvg-convert', ['-w', s, '-h', s, '-o', file], { input: markup }); };

// Web / PWA
fs.writeFileSync('public/favicon.svg', svg(glyph(1.15), tile(24)));
png(32, svg(glyph(1.15), tile(24)), 'public/favicon-32.png');
png(180, svg(glyph(1.1), tile(0)), 'public/apple-touch-icon.png');
for (const s of [192, 512]) {
  png(s, svg(glyph(1.1), tile(0)), `public/icon-${s}.png`);          // any
  png(s, svg(glyph(0.95), tile(0)), `public/icon-maskable-${s}.png`); // maskable: dentro de la zona segura
}

// Android (Capacitor): foreground adaptativo 108 dp + iconos legacy 48 dp
const RES = 'android/app/src/main/res';
for (const [d, f] of [['mdpi', 1], ['hdpi', 1.5], ['xhdpi', 2], ['xxhdpi', 3], ['xxxhdpi', 4]]) {
  png(108 * f, svg(glyph(1)), `${RES}/mipmap-${d}/ic_launcher_foreground.png`);
  png(48 * f, svg(glyph(1.15), tile(24)), `${RES}/mipmap-${d}/ic_launcher.png`);
  png(48 * f, svg(glyph(1.05), `<circle cx="54" cy="54" r="54" fill="${BG}"/>`), `${RES}/mipmap-${d}/ic_launcher_round.png`);
}
fs.writeFileSync(`${RES}/values/ic_launcher_background.xml`, `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#0A0A0A</color>\n</resources>\n`);
console.log('✓ iconos (web, PWA y Android)');
