# Avisos de terceros / Third-party notices

Ross Tools is MIT-licensed. The files below are redistributed unmodified (except where noted) from the public `public/` folder, under their own licenses. / Ross Tools es MIT. Estos archivos se redistribuyen sin cambios (salvo lo indicado) desde `public/`, con sus propias licencias.

| Component | Where | License | Source |
|---|---|---|---|
| Tesseract OCR engine (`tesseract-core*.wasm.js`) and worker | `public/ocr/` | Apache-2.0 | https://github.com/naptha/tesseract.js · https://github.com/naptha/tesseract.js-core · https://github.com/tesseract-ocr/tesseract |
| Tesseract language data `eng`, `spa` ("best_int", gzip) | `public/ocr/` | Apache-2.0 | https://github.com/naptha/tessdata (`@tesseract.js-data/eng`, `@tesseract.js-data/spa`) |
| ONNX Runtime Web (`ort*.js`, `ort-wasm-simd-threaded.wasm`) | `public/ort/` | MIT | https://github.com/microsoft/onnxruntime (`.mjs` files renamed to `.js`) |
| zxing-cpp compiled by zxing-wasm (`zxing_reader.wasm`) | `public/ort/` | Apache-2.0 (zxing-cpp) · MIT (zxing-wasm) | https://github.com/zxing-cpp/zxing-cpp · https://github.com/Sec-ant/zxing-wasm |
| MODNet, ONNX fp16 (`modnet.onnx`) | `public/models/` | Apache-2.0 | https://github.com/ZHKKKe/MODNet · https://huggingface.co/Xenova/modnet |
| U²-Net-P, ONNX (`u2netp.onnx`) | `public/models/` | Apache-2.0 | https://github.com/xuebinqin/U-2-Net · https://github.com/danielgatis/rembg |

Apache License 2.0: https://www.apache.org/licenses/LICENSE-2.0 · MIT License: https://opensource.org/license/mit

Libraries bundled by the build (`jsbarcode`, `pdf-lib`, `pdfjs-dist`, `qr-code-styling`, `lucide-static`…) keep their own licenses, listed in `package.json` and each package's `LICENSE` in `node_modules`.

## marked (Markdown preview)

- `marked` 18, MIT License, https://github.com/markedjs/marked. Used by the Markdown preview tool; raw HTML and unsafe links are neutralized in our renderer.
