# Changelog

## 0.23.1

### Fixed

- In the Android app, tapping a link could be counted twice in the statistics: the WebView cancels the request when the page navigates and the event was then re-sent from the offline queue. Failed sends are now queued only if the page is still alive 1.5 s later.

## 0.23.0

### Added

- **Anonymous usage statistics**, the same on the web, the installed PWA and the Android app, with a `source` on every event so they can be told apart. Pages, tool taps, the options chosen in lists, checkboxes and sliders, file type and approximate size (never the name or content), success or error and how long it took, downloads, flows, searches that returned nothing, and errors with scrubbed messages plus device details to help reproduce them. Sent to a self-hosted Umami at `stats.rossmel.com`. The app queues events while offline and sends them later.
- **Privacy page** (`/privacidad`, `/en/privacy`, linked from the footer) that says exactly what is and is not measured, and an off switch per device. Do Not Track and Global Privacy Control are honoured.
- `docs/ANALITICA.md` with the event catalogue, how to add events and the questions they answer.

## 0.22.0

### Added

- **Guides section** (`/guias/` and `/en/guides/`) with eight articles that answer concrete searches: merge PDFs without uploading them, what you lose when compressing a PDF, sign a PDF for free (and what that signature is worth), Word to PDF without uploading, image or scanned PDF to text (OCR), remove a background without uploading the photo, password-protect a PDF, and how to check whether a website uploads your files (Network tab and offline test).
- Each guide has Article and BreadcrumbList structured data, links to the tools it recommends, and links to other guides. Tool pages list their related guides, and the footer links to the index.

## 0.21.0

### Added

- **Seven quick tools**, all running in your browser: **PDF to text** (pdf.js), **Sort and clean lines** (A-Z, natural order, duplicates, shuffle, number, undo), **Lorem ipsum generator**, **Markdown preview** (marked; raw HTML and `javascript:` links are neutralized), **Unix timestamp converter** (seconds, ms, µs; time zones), **Color converter and WCAG contrast checker** and **Regex tester** (highlighting, groups, live replace).
- Guides, FAQ, structured data, OG images, README and marketing sheets for each one. 41 tools in total.

### Fixed

- PDF to text: "1 page" is no longer written "1 pages".

## 0.20.1

### Fixed

- **Android app: OCR.** It hung on "Preparing the engine" because Android unpacks the `.gz` files of the app's assets, so the language data is named `eng.traineddata` there, not `.gz`. The app now asks for the right names. The web version was not affected.

## 0.20.0

### New

- **Sign PDF:** draw your signature with the mouse or finger, type your name in a handwriting font or upload an image; drag it into place, resize it, add several (and text such as the date) and download. It is a signature as an image, not a certificate-based digital signature, and the page says so. Works on rotated pages too.
- **OCR, image or scanned PDF to text** with Tesseract compiled to WebAssembly (Spanish and English). Copy the text, download a `.txt`, or get a searchable PDF that keeps the original image with the text on top.
- **Remove image background** with AI that runs in the browser: MODNet for people and U²-Net for objects and products. Transparent PNG or a new background color.
- **QR and barcode reader** from an image, pasting, or the camera (web only), with zxing-cpp compiled to WebAssembly.
- **Barcode generator:** EAN-13, EAN-8, UPC, Code 128, Code 39, ITF-14, Codabar, MSI and Pharmacode, as PNG or SVG.
- **Calculators** on the home page: a card that points to calc.rossmel.com, which stays a separate site.

### Changed

- The engines and models (about 46 MB: Tesseract, ONNX Runtime, two small models and the zxing reader) are self-hosted under `public/` instead of a third-party CDN, so they also work offline in the Android app. The APK grows accordingly. See `docs/MOTORES.md`.
- The service worker serves those heavy files from its cache without re-downloading them.
- The camera is now allowed for the site itself (`Permissions-Policy: camera=(self)`); it is only used by the reader, when you press the button.

## 0.19.0

### Changed

- **New name: Ross Tools** (it was "Rossmel's Tools"). Updated in the site header, page titles, the PWA, the structured data and the Android app name. The address, `tools.rossmel.com`, stays the same.

## 0.18.0

### New

- **Share files to the app.** On Android, Rossmel's Tools now appears in the Share sheet of other apps (Files, gallery, WhatsApp…) for PDFs, images, Word, Excel, PowerPoint, OpenDocument and ZIP. The file opens on the home page with its suggested tools, as if you had dropped it there.
- **New logo:** an open-end wrench in lime on black, for the site, the PWA and the Android launcher (which still had Capacitor's default icon).

## 0.17.1

### Fixed

- **Android app: navigation.** Links to tools and the language switch opened the home page, because the app's local server doesn't resolve folders; they now open the right page.
- Word to PDF no longer loads the human check inside the app.
- Sharing twice in a row no longer raises an error.

## 0.17.0

### New

- **Android app.** Rossmel's Tools as an app (`com.rossmel.tools`, Android 8+), with the whole site inside the APK so it works offline. Results are saved through Android's Share sheet, since the WebView can't download files.
- **Update notice in the app:** on opening it checks `tools.rossmel.com/version.json` and, if there is a newer version, shows a link to the APK. With F-Droid, updates arrive on their own.
- **Protect PDF and Unlock PDF**, with AES-256 via QPDF compiled to WebAssembly. Nothing is uploaded.
- **Compress PDF, PDF watermark, page numbers, rotate and delete pages** as their own tools.
- **UUID generator, password generator, JWT decoder and CSV ⇄ JSON.**
- **Flows:** chain several steps (convert, merge, extract, rotate…) and save them in your browser.
- **Word, Excel and PowerPoint to PDF in your browser** (LibreOffice compiled to WebAssembly); the server stays as a fallback for Safari.
- Installable as a web app (PWA), with pinned and recent tools on the home page.

### Not in the app

- Word, Excel and PowerPoint to PDF: it needs a cross-origin isolated page, which the Android WebView can't give. Use the site in Chrome.
