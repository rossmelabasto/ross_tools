# Motores y modelos alojados en el sitio

OCR, quitar fondo y el lector de códigos de barras corren en WebAssembly. Sus archivos pesados están **dentro del repo** (carpeta `public/`), no en una CDN: así funcionan sin conexión (también en la app de Android) y no dependen de ningún tercero. Cloudflare Pages admite hasta 25 MiB por archivo; el más grande pesa 14,8 MB.

| Carpeta | Archivo | Tamaño | Origen |
|---|---|---|---|
| `public/ocr/` | `worker.min.js` | 111 KB | `node_modules/tesseract.js/dist/worker.min.js` |
| `public/ocr/` | `tesseract-core-simd-lstm.wasm.js`, `tesseract-core-lstm.wasm.js` | 3,9 MB c/u | `node_modules/tesseract.js-core/` (con y sin SIMD) |
| `public/ocr/` | `eng.traineddata.gz`, `spa.traineddata.gz` | 2,9 y 2,1 MB | `node_modules/@tesseract.js-data/{eng,spa}/4.0.0_best_int/` |
| `public/ort/` | `ort.wasm.min.js`, `ort-wasm-simd-threaded.js`, `ort-wasm-simd-threaded.wasm` | 54 KB, 25 KB, 14,8 MB | `node_modules/onnxruntime-web/dist/` (los `.mjs` se renombran a `.js`) |
| `public/ort/` | `zxing_reader.wasm` | 959 KB | `node_modules/zxing-wasm/dist/reader/` |
| `public/models/` | `modnet.onnx` | 13 MB | Hugging Face `Xenova/modnet`, `onnx/model_fp16.onnx` (Apache-2.0) |
| `public/models/` | `u2netp.onnx` | 4,6 MB | rembg, `u2netp.onnx` (Apache-2.0) |

- Los `.mjs` de ONNX Runtime se renombran a `.js` porque el servidor local de la app de Android podría servir `.mjs` sin tipo JavaScript y el WebView rechazaría el módulo.
- ONNX Runtime corre con **un solo hilo** (`numThreads = 1`): no necesita aislamiento de origen (COOP/COEP), que solo tienen las páginas de Word a PDF.
- `public/sw.js` guarda estos archivos la primera vez y luego los sirve sin volver a descargarlos.
- Se descartaron `@imgly/background-removal` (AGPL) y RMBG-1.4 (licencia no comercial): el sitio es MIT y gratis, conviene no mezclar licencias.
- Al actualizar una librería: volver a copiar los archivos de `node_modules` a `public/` y probar cada herramienta (`/ocr-imagen-a-texto`, `/quitar-fondo-imagen`, `/lector-qr-codigo-barras`).
