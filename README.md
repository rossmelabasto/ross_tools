# ross_tools · tools.rossmel.com

Free online tools that run in the browser: no sign-up, files stay on your device. Word/Excel/PowerPoint to PDF also runs in the browser (ZetaOffice, LibreOffice compiled to WebAssembly, engine loaded from its CDN); a server is only the fallback for browsers without cross-origin isolation, such as Safari.
Herramientas web gratis que corren en el navegador: sin registro, tus archivos no salen de tu equipo (Word/Excel/PowerPoint a PDF también corre en el navegador; un servidor es solo el respaldo para navegadores que no pueden).

| Tool / Herramienta | ES | EN |
|---|---|---|
| QR code generator (colors, logo, PNG/SVG, WiFi) | `/generador-qr` | `/en/qr-code-generator` |
| Image converter: JPG/PNG/WebP/AVIF, iPhone HEIC, resize, max file size, ZIP | `/convertir-imagenes` | `/en/image-converter` |
| Quick image editor: crop (free/1:1/4:5/16:9/9:16), rotate/flip, exact size, brightness/contrast/saturation/B&W, target KB, shows & strips EXIF/GPS | `/editor-imagenes` | `/en/image-editor` |
| Word/Excel/PowerPoint/LibreOffice to PDF (in the browser; server only as fallback, see below) | `/word-a-pdf` | `/en/word-to-pdf` |
| Merge PDF (reorder files) | `/unir-pdf` | `/en/merge-pdf` |
| Organize/split PDF: thumbnails, rotate, delete, reorder, extract, split to ZIP | `/organizar-pdf` | `/en/organize-pdf` |
| Split PDF by chapters: bookmarks, text headings, hand-marked pages, page ranges, ZIP | `/partir-pdf-por-capitulos` | `/en/split-pdf-by-chapters` |
| Images (incl. HEIC) to PDF: A4/Letter/fit, margins | `/imagenes-a-pdf` | `/en/images-to-pdf` |
| PDF to JPG/PNG at 72/150/300 dpi | `/pdf-a-imagenes` | `/en/pdf-to-images` |
| Compress PDF (redraws pages as JPG, quality and dpi) | `/comprimir-pdf` | `/en/compress-pdf` |
| Text watermark on every PDF page | `/marca-de-agua-pdf` | `/en/pdf-watermark` |
| Add page numbers to a PDF | `/numerar-paginas-pdf` | `/en/add-page-numbers-pdf` |
| Rotate all pages of a PDF | `/girar-pdf` | `/en/rotate-pdf` |
| Delete pages from a PDF | `/eliminar-paginas-pdf` | `/en/delete-pdf-pages` |
| Sign a PDF: draw, type or upload a signature, drag it into place (pdf-lib) | `/firmar-pdf` | `/en/sign-pdf` |
| Protect a PDF with a password (AES-256, via QPDF WASM) | `/proteger-pdf` | `/en/protect-pdf` |
| Remove a PDF password or restrictions | `/desbloquear-pdf` | `/en/unlock-pdf` |
| OCR: image or scanned PDF to text, optional searchable PDF (Tesseract, Spanish + English) | `/ocr-imagen-a-texto` | `/en/ocr-image-to-text` |
| Remove an image background with AI (MODNet for people, U²-Net for objects) | `/quitar-fondo-imagen` | `/en/remove-image-background` |
| QR and barcode reader: image, paste or camera (zxing-cpp WASM) | `/lector-qr-codigo-barras` | `/en/qr-barcode-reader` |
| Barcode generator: EAN-13/8, UPC, Code 128/39, ITF-14… PNG/SVG (JsBarcode) | `/generador-codigo-de-barras` | `/en/barcode-generator` |
| UUID v4 / v7 generator | `/generador-uuid` | `/en/uuid-generator` |
| Secure password generator | `/generador-contrasenas` | `/en/password-generator` |
| JWT decoder (header, payload, dates) | `/decodificar-jwt` | `/en/jwt-decoder` |
| CSV to JSON and JSON to CSV | `/csv-a-json` | `/en/csv-to-json` |
| Giant full-screen text sign (shareable link) | `/cartel` | `/en/giant-text-sign` |
| Word and character counter | `/contador-palabras` | `/en/word-counter` |
| Case converter + text cleanup | `/convertir-texto` | `/en/text-case-converter` |
| Text diff | `/comparar-textos` | `/en/text-compare` |
| JSON formatter/validator | `/json` | `/en/json-formatter` |
| Base64 (UTF-8, URL-safe) | `/base64` | `/en/base64` |
| URL encode/decode + parser | `/url` | `/en/url-encoder` |
| Hash MD5/SHA-1/256/384/512 (text or file) | `/hash` | `/en/hash-generator` |
| PDF to text: extract the selectable text page by page (pdf.js) | `/pdf-a-texto` | `/en/pdf-to-text` |
| Sort and clean lines: A-Z, natural, duplicates, shuffle, number, undo | `/ordenar-y-limpiar-lineas` | `/en/sort-and-clean-lines` |
| Lorem ipsum generator (paragraphs, sentences, words) | `/lorem-ipsum` | `/en/lorem-ipsum-generator` |
| Markdown live preview, copy or download HTML (marked, MIT) | `/vista-previa-markdown` | `/en/markdown-preview` |
| Unix timestamp converter (seconds/ms/µs, time zones) | `/convertidor-timestamp` | `/en/unix-timestamp-converter` |
| Color converter HEX/RGB/HSL + WCAG contrast checker | `/convertidor-de-colores` | `/en/color-converter` |
| Regex tester: highlighting, groups, live replace | `/probador-de-regex` | `/en/regex-tester` |

## PWA

The site is an installable PWA (manifest in `public/manifest*.webmanifest`, service worker in `public/sw.js`, icons from `scripts/build-icons.mjs`). Pages are network-first with an offline fallback; static files are cache-first. `/api/`, the Word to PDF pages and `/zeta/` are never intercepted.

## Stack

- [Astro](https://astro.build) 7, static output: every page is pre-rendered HTML; each tool is a small `<script>` bundled by Vite.
- Tailwind CSS v4. Colors and fonts come from `brand.rossmel.com` (the `ross_brand` design system), with a local fallback in `src/styles/global.css`.
- Images: [jSquash](https://github.com/jamsinclair/jSquash) (Squoosh's MozJPEG, WebP, AVIF and OxiPNG encoders in WebAssembly) running in a Web Worker, [`heic-to`](https://github.com/hoppergee/heic-to) (libheif, LGPL-3.0, loaded as a separate unmodified chunk only for HEIC files) [`fflate`](https://github.com/101arrowz/fflate) for ZIP and [`exifr`](https://github.com/MikeKovarik/exifr) to read photo metadata. A target file size is reached with a binary search over the encoder quality. Each encoder is downloaded only when its format is picked.
- PDF: [`pdf-lib`](https://pdf-lib.js.org) (MIT) creates and edits PDFs; [`pdf.js`](https://mozilla.github.io/pdf.js/) (`pdfjs-dist`, Apache-2.0, Firefox's viewer) renders pages to canvas for thumbnails and PDF→images, and reads bookmarks and page text (split by chapters). Chapter parts are copied page by page with `copyPages`, never re-rendered, so they keep the original quality. The cut logic (ranges, text-heading detection, file names) is pure code in `src/lib/chapters.ts`. Both are lazy-loaded.
- OCR: [`tesseract.js`](https://github.com/naptha/tesseract.js) v7 (Apache-2.0), Tesseract compiled to WebAssembly, with the Spanish and English "best_int" language data. Background removal: [`onnxruntime-web`](https://onnxruntime.ai) (MIT) running MODNet (Apache-2.0) and U²-Net-P (Apache-2.0). Barcode reading: [`zxing-wasm`](https://github.com/Sec-ant/zxing-wasm) (MIT); barcode drawing: [`jsbarcode`](https://github.com/lindell/JsBarcode) (MIT). All of these engines and models are **self-hosted** under `public/ocr`, `public/ort` and `public/models` (see [`docs/MOTORES.md`](docs/MOTORES.md)), so nothing is fetched from a third party at run time.
- Icons: [Lucide](https://lucide.dev) (`lucide-static`, ISC), inlined as SVG at build time.
- Libraries: [`qr-code-styling`](https://github.com/kozakdenys/qr-code-styling), [`diff`](https://github.com/kpdecker/jsdiff) (Myers algorithm), [`js-md5`](https://github.com/emn178/js-md5). Everything else uses browser APIs (`Intl.Segmenter`, Web Crypto, `URL`, `TextEncoder`, Fullscreen).
- Light/dark theme (follows the system, remembers the choice) and Spanish/English with `hreflang`.

## Structure

```
src/data/tools.ts        catalog: id, category, slug/name/title/description per language
src/i18n/index.ts        shared UI strings (es/en)
src/tools/<id>.astro     each tool's UI + client script (receives `lang`)
src/components/ToolPage  maps id → tool component
src/pages/[slug].astro   Spanish routes (getStaticPaths from the catalog)
src/pages/en/[slug].astro English routes
src/lib/                 pure functions (text, encoding), testable in Node
```

Adding a tool: an entry in `src/data/tools.ts` + `src/tools/<id>.astro` + register it in `src/components/ToolPage.astro`.

## Guides (`/guias/`, `/en/guides/`)

Articles that answer concrete searches ("merge PDFs without uploading them", "sign a PDF for free"…). They live in `src/data/articles.ts` (ES and EN together), rendered by `layouts/Article.astro` with Article and BreadcrumbList structured data. Tool pages link to their related guides. To add one: a new entry in `articles.ts` (title ≤ 60 characters, description 120-160) and check that every technical claim matches the tool's real behaviour.

## Analytics and privacy (`/privacidad`, `/en/privacy`)

Anonymous usage statistics, identical on the web, the PWA and the Android app (`src/lib/stats.ts`), sent to a self-hosted [Umami](https://umami.is) at `stats.rossmel.com`; on the web Cloudflare Web Analytics adds country-level visit counts. No cookies, no accounts, no file names or contents, nothing typed into text fields. It honours Do Not Track and Global Privacy Control, and the privacy page has an off switch. The event catalogue, how to add events and how to query them are in [`docs/ANALITICA.md`](docs/ANALITICA.md).

## Tool suggestions (`/sugerir`, `/en/suggest`)

The only server-side piece: a Cloudflare Pages Function (`functions/api/suggest.ts`) that stores suggestions in
Cloudflare D1 and notifies via Telegram. Defenses: same-origin check, body size limit, honeypot field,
server-side Turnstile verification, 5 submissions/hour per IP (stored as a SHA-256 of IP + day + secret, never the IP),
parameterized SQL, HTML-escaped notifications. Suggestions are never shown publicly.

- D1 binding `DB` is declared in `wrangler.jsonc`; schema in `migrations/` (`npx wrangler d1 migrations apply ross-tools --remote`).
- Secrets (Pages → Settings → Variables and Secrets, type *Secret*): `TURNSTILE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`.
- Read suggestions: `npx wrangler d1 execute ross-tools --remote --command "SELECT * FROM suggestions ORDER BY id DESC"`.
- Local test: put `TURNSTILE_SECRET_KEY=1x0000000000000000000000000000000AA` in `.dev.vars` (git-ignored), build with
  `PUBLIC_TURNSTILE_SITE_KEY=1x00000000000000000000AA npm run build`, run `npx wrangler d1 migrations apply ross-tools --local`
  and `npx wrangler pages dev` (http://localhost:8788).

## Office to PDF (`/word-a-pdf`)

The one tool where the file **does** leave the browser (the page says so). Flow: browser → Pages Function
`functions/api/office.ts` (origin check, 20 MB limit, extension allow-list, magic-byte check, Turnstile,
10 conversions/hour per IP hash) → Cloudflare Tunnel → a small nginx proxy on the author's home server
(shared-key header, only the LibreOffice route, 20 MB, 2 concurrent, no access logs) →
[Gotenberg](https://gotenberg.dev) (LibreOffice) on an **internal Docker network with no internet or LAN access**,
1 CPU, 1.2 GB RAM, 90 s timeout. Nothing is stored. Secrets: `OFFICE_API_URL`, `OFFICE_API_KEY`.

## Development

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # type check
npm run build    # → dist/
```

## Deploy

Cloudflare Pages, connected to this repo (Connect to Git): build command `npm run build`, output `dist`,
Node 22, custom domain `tools.rossmel.com`. Analytics: Cloudflare Web Analytics (cookie-less).

## License

MIT

## Contributing / Agregar una herramienta

Step-by-step checklist (code, share image, version, and the texts elsewhere that mention the tool count): [`docs/AGREGAR-HERRAMIENTA.md`](docs/AGREGAR-HERRAMIENTA.md).
