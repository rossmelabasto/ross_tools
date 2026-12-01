# ross_tools · tools.rossmel.com

Free online tools that run entirely in the browser: no sign-up, nothing is uploaded.
Herramientas web gratis que corren en el navegador: sin registro, nada se sube a un servidor.

| Tool / Herramienta | ES | EN |
|---|---|---|
| QR code generator (colors, logo, PNG/SVG, WiFi) | `/generador-qr` | `/en/qr-code-generator` |
| Giant full-screen text sign (shareable link) | `/cartel` | `/en/giant-text-sign` |
| Word and character counter | `/contador-palabras` | `/en/word-counter` |
| Case converter + text cleanup | `/convertir-texto` | `/en/text-case-converter` |
| Text diff | `/comparar-textos` | `/en/text-compare` |
| JSON formatter/validator | `/json` | `/en/json-formatter` |
| Base64 (UTF-8, URL-safe) | `/base64` | `/en/base64` |
| URL encode/decode + parser | `/url` | `/en/url-encoder` |
| Hash MD5/SHA-1/256/384/512 (text or file) | `/hash` | `/en/hash-generator` |

## Stack

- [Astro](https://astro.build) 7, static output: every page is pre-rendered HTML; each tool is a small `<script>` bundled by Vite.
- Tailwind CSS v4. Colors and fonts come from `brand.rossmel.com` (the `ross_brand` design system), with a local fallback in `src/styles/global.css`.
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
